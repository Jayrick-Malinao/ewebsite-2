import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import ts from "typescript";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
function compile(file) {
  const source = fs.readFileSync(path.join(root, "src", "features", "maternal-care", file), "utf8");
  return ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2017 } }).outputText;
}
const validation = {};
vm.runInNewContext(compile("validation.ts"), { exports: validation });

function actionsWith({ session = { role: "Health Worker" }, residentExists = true, failInsert = false, affectedRows = 1 } = {}) {
  const calls = [];
  const connection = {
    async beginTransaction() { calls.push({ operation: "begin" }); },
    async commit() { calls.push({ operation: "commit" }); },
    async rollback() { calls.push({ operation: "rollback" }); },
    release() { calls.push({ operation: "release" }); },
    async execute(sql, values) {
      calls.push({ sql, values: Array.from(values) });
      if (sql.startsWith("SELECT id FROM residents")) return [residentExists ? [{ id: 8 }] : []];
      if (sql.startsWith("SELECT MAX")) return [[{ last_number: 2 }]];
      if (failInsert) throw new Error("insert failed");
      return [{ insertId: 13 }];
    },
  };
  const modules = {
    "next/cache": { revalidatePath() {} },
    "next/navigation": { redirect(value) { throw new Error(`redirect:${value}`); } },
    "@/lib/db": { pool: {
      async getConnection() { return connection; },
      async execute(sql, values) { calls.push({ sql, values: Array.from(values) }); return [{ affectedRows }]; },
    } },
    "@/lib/session": { getSession: async () => session },
    "@/lib/dates": { manilaToday: () => "2026-12-21" },
    "./validation": validation,
  };
  const actions = {};
  vm.runInNewContext(compile("actions.ts"), { exports: actions, require: (name) => {
    if (!(name in modules)) throw new Error(`Unexpected dependency ${name}`);
    return modules[name];
  } });
  return { actions, calls };
}
function form(values = {}) {
  const data = new FormData();
  for (const [key, value] of Object.entries({ resident_id: "8", pregnancy_status: "Pregnant", prenatal_visit_count: "0", ...values })) data.set(key, value);
  return data;
}

test("validates date order, status, unsigned count and clinical field lengths", () => {
  const base = { ...validation.emptyMaternalValues(), resident_id: "8", pregnancy_status: "Pregnant" };
  assert.equal(validation.expectedDelivery("2024-02-29"), "2024-12-05");
  assert.equal(Object.keys(validation.validateMaternal(base, "2026-12-21")).length, 0);
  assert.ok(validation.validateMaternal({ ...base, last_menstrual_period: "2026-12-20", expected_delivery_date: "2026-12-19" }, "2026-12-21").expected_delivery_date);
  assert.ok(validation.validateMaternal({ ...base, actual_delivery_date: "2026-12-22" }, "2026-12-21").actual_delivery_date);
  assert.ok(validation.validateMaternal({ ...base, prenatal_visit_count: "" }, "2026-12-21").prenatal_visit_count);
  assert.ok(validation.validateMaternal({ ...base, prenatal_visit_count: "4294967296" }, "2026-12-21").prenatal_visit_count);
  assert.ok(validation.validateMaternal({ ...base, pregnancy_status: "Invalid" }, "2026-12-21").pregnancy_status);
  assert.ok(validation.validateMaternal({ ...base, remarks: "a".repeat(5001) }, "2026-12-21").remarks);
});
test("create locks the resident, assigns the next pregnancy number and commits", async () => {
  const { actions, calls } = actionsWith();
  await assert.rejects(actions.createMaternalRecord({}, form({ medications: "note" })), /redirect:\/maternal-care\/13/);
  assert.equal(calls[0].operation, "begin");
  assert.match(calls[1].sql, /FOR UPDATE/);
  assert.equal(calls[3].values[12], "note");
  assert.equal(calls[3].values[14], 3);
  assert.equal(calls[4].operation, "commit");
  assert.equal(calls[5].operation, "release");
});
test("create rolls back on missing resident or insert failure", async () => {
  const missing = actionsWith({ residentExists: false });
  const result = await missing.actions.createMaternalRecord({}, form());
  assert.ok(result.errors.resident_id);
  assert.equal(missing.calls[2].operation, "rollback");
  const failed = actionsWith({ failInsert: true });
  await assert.rejects(failed.actions.createMaternalRecord({}, form()), /insert failed/);
  assert.equal(failed.calls[4].operation, "rollback");
  assert.equal(failed.calls[5].operation, "release");
});
test("edit targets the existing resident; delete requires confirmation and authorization", async () => {
  const { actions, calls } = actionsWith();
  await assert.rejects(actions.updateMaternalRecord(4, {}, form({ delivery_type: "Normal" })), /redirect:\/maternal-care\/4/);
  assert.match(calls[0].sql, /WHERE id = \? AND resident_id = \?$/);
  assert.deepEqual(calls[0].values.slice(-2), [4, 8]);
  const deniedEdit = actionsWith({ affectedRows: 0 });
  await assert.rejects(deniedEdit.actions.updateMaternalRecord(4, {}, form()), /resident has changed/);
  const data = new FormData();
  data.set("id", "4");
  await assert.rejects(actions.deleteMaternalRecord(data), /must be confirmed/);
  data.set("confirmed", "yes");
  await assert.rejects(actions.deleteMaternalRecord(data), /redirect:\/maternal-care/);
  const denied = actionsWith({ session: { role: "Other" } });
  await assert.rejects(denied.actions.createMaternalRecord({}, form()));
  assert.equal(denied.calls.length, 0);
});
