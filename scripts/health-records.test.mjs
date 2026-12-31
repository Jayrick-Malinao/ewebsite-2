import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import ts from "typescript";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
function compile(...file) {
  const source = fs.readFileSync(path.join(root, "src", "features", ...file), "utf8");
  return ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2017 } }).outputText;
}
const residentValidation = {};
vm.runInNewContext(compile("residents", "validation.ts"), { exports: residentValidation, require: () => ({}) });
const validation = {};
vm.runInNewContext(compile("health-records", "validation.ts"), { exports: validation, require: (name) => {
  if (name === "@/features/residents/validation") return residentValidation;
  throw new Error(`Unexpected dependency ${name}`);
} });

function actionsWith({ session = { role: "Health Worker" }, residentExists = true, duplicate = false, originalResident = 8, affectedRows = 1 } = {}) {
  const calls = [];
  const actions = {};
  const modules = {
    "next/cache": { revalidatePath() {} },
    "next/navigation": { redirect(value) { throw new Error(`redirect:${value}`); } },
    "@/lib/db": { pool: { async execute(sql, values) {
      calls.push({ sql, values: Array.from(values) });
      if (sql.startsWith("SELECT id FROM residents")) return [residentExists ? [{ id: 8 }] : []];
      if (sql.startsWith("SELECT resident_id")) return [[{ resident_id: originalResident }]];
      if (sql.startsWith("SELECT id FROM health_records")) return [duplicate ? [{ id: 12 }] : []];
      return [{ affectedRows }];
    } } },
    "@/lib/session": { getSession: async () => session },
    "./validation": validation,
  };
  vm.runInNewContext(compile("health-records", "actions.ts"), { exports: actions, require: (name) => {
    if (!(name in modules)) throw new Error(`Unexpected dependency ${name}`);
    return modules[name];
  } });
  return { actions, calls };
}

function form(values = {}) {
  const data = new FormData();
  for (const [key, value] of Object.entries({ resident_id: "8", blood_type: "A+", ...values })) data.set(key, value);
  return data;
}

test("health record validation follows blood type, phone, name and length rules", () => {
  const base = { ...validation.emptyRecordValues(), resident_id: "8", emergency_contact_number: "0918-7111-344" };
  assert.equal(Object.keys(validation.validateRecord(base, "create")).length, 0);
  assert.ok(validation.validateRecord({ ...base, blood_type: "A" }, "create").blood_type);
  assert.ok(validation.validateRecord({ ...base, emergency_contact_first_name: "O'Neil" }, "create").emergency_contact_first_name);
  assert.equal(validation.validateRecord({ ...base, emergency_contact_first_name: "O'Neil" }, "edit").emergency_contact_first_name, undefined);
  assert.ok(validation.validateRecord({ ...base, emergency_contact_number: "+639187111344" }, "create").emergency_contact_number);
  assert.equal(validation.validateRecord({ ...base, emergency_contact_number: "+639187111344" }, "edit").emergency_contact_number, undefined);
  assert.ok(validation.validateRecord({ ...base, notes: "x".repeat(5001) }, "edit").notes);
});

test("create normalizes medical data and verifies resident and duplicate", async () => {
  const { actions, calls } = actionsWith();
  await assert.rejects(actions.createHealthRecord({}, form({ allergies: "penicillin", emergency_contact_first_name: "jane", emergency_contact_number: "0918-7111-344" })), /redirect:\/health-records/);
  assert.equal(calls.length, 3);
  assert.match(calls[2].sql, /^INSERT INTO health_records/);
  assert.equal(calls[2].values[2], "Penicillin");
  assert.equal(calls[2].values[8], "Jane");
  assert.equal(calls[2].values[9], "639187111344");
  const duplicate = actionsWith({ duplicate: true });
  const result = await duplicate.actions.createHealthRecord({}, form());
  assert.ok(result.errors.resident_id);
  assert.equal(duplicate.calls.length, 2);
});

test("missing residents and unauthorized users cannot write", async () => {
  const missing = actionsWith({ residentExists: false });
  const result = await missing.actions.createHealthRecord({}, form());
  assert.ok(result.errors.resident_id);
  assert.equal(missing.calls.length, 1);
  for (const session of [null, { role: "Other" }]) {
    const denied = actionsWith({ session });
    await assert.rejects(denied.actions.createHealthRecord({}, form()));
    assert.equal(denied.calls.length, 0);
  }
});

test("edit cannot reassign a resident, and deletion requires confirmation", async () => {
  const { actions, calls } = actionsWith({ originalResident: 9 });
  const result = await actions.updateHealthRecord(42, {}, form());
  assert.ok(result.errors.resident_id);
  assert.equal(calls.length, 1);
  const deletion = new FormData();
  deletion.set("id", "42");
  await assert.rejects(actions.deleteHealthRecord(deletion), /must be confirmed/);
  deletion.set("confirmed", "yes");
  await assert.rejects(actions.deleteHealthRecord(deletion), /redirect:\/health-records/);
  assert.match(calls[1].sql, /WHERE id = \?$/);
  assert.equal(calls[1].values[0], 42);
});
