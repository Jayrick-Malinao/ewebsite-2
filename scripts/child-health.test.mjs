import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import ts from "typescript";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
function compile(file) {
  const source = fs.readFileSync(path.join(root, "src", "features", "child-health", file), "utf8");
  return ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2017 } }).outputText;
}
const validation = {};
vm.runInNewContext(compile("validation.ts"), { exports: validation });

function actionsWith({ session = { role: "Health Worker" }, eligible = true, originalResident = 8 } = {}) {
  const calls = [];
  const modules = {
    "next/cache": { revalidatePath() {} },
    "next/navigation": { redirect(value) { throw new Error(`redirect:${value}`); } },
    "@/lib/db": { pool: { async execute(sql, values) {
      calls.push({ sql, values: Array.from(values) });
      if (sql.startsWith("SELECT id FROM residents")) return [eligible ? [{ id: 8 }] : []];
      if (sql.startsWith("SELECT resident_id")) return [[{ resident_id: originalResident }]];
      return [{ affectedRows: 1, insertId: 13 }];
    } } },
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
  for (const [key, value] of Object.entries({ resident_id: "8", assessment_date: "2026-12-21", ...values })) data.set(key, value);
  return data;
}

test("child health validates dates, growth bounds and permitted statuses", () => {
  const base = { ...validation.emptyChildValues("2026-12-21"), resident_id: "8" };
  assert.equal(validation.childEarliestBirth("2026-12-21"), "2020-12-21");
  assert.equal(validation.childEarliestBirth("2028-02-29"), "2022-03-01");
  assert.equal(Object.keys(validation.validateChild(base, "2026-12-21")).length, 0);
  assert.ok(validation.validateChild({ ...base, assessment_date: "2026-12-22" }, "2026-12-21").assessment_date);
  assert.ok(validation.validateChild({ ...base, vitamin_a_date: "2026-02-30" }, "2026-12-21").vitamin_a_date);
  assert.ok(validation.validateChild({ ...base, weight_kg: "300.01" }, "2026-12-21").weight_kg);
  assert.ok(validation.validateChild({ ...base, height_cm: "-1" }, "2026-12-21").height_cm);
  assert.ok(validation.validateChild({ ...base, nutritional_status: "Invalid" }, "2026-12-21").nutritional_status);
});

test("create checks eligibility, stores fields and redirects to the created record", async () => {
  const { actions, calls } = actionsWith();
  await assert.rejects(actions.createChildRecord({}, form({ weight_kg: "12.5", nutritional_status: "Normal" })), /redirect:\/child-health\/13/);
  assert.deepEqual(calls[0].values, [8, "2020-12-21", "2026-12-21"]);
  assert.equal(calls[1].values[2], "12.5");
  assert.equal(calls[1].values[4], "Normal");
  const ineligible = actionsWith({ eligible: false });
  const result = await ineligible.actions.createChildRecord({}, form());
  assert.ok(result.errors.resident_id);
  assert.equal(ineligible.calls.length, 1);
});

test("edit saves preventive care and preserves the resident", async () => {
  const { actions, calls } = actionsWith();
  await assert.rejects(actions.updateChildRecord(4, {}, form({
    vitamin_a_status: "Given", vitamin_a_date: "2026-12-20",
    deworming_status: "Not Due", remarks: "Follow up",
  })), /redirect:\/child-health/);
  assert.match(calls[1].sql, /^UPDATE child_healths/);
  assert.equal(calls[1].values[0], 8);
  assert.equal(calls[1].values[6], "Given");
  assert.equal(calls[1].values[7], "2026-12-20");
  assert.equal(calls[1].values[8], "Not Due");
  assert.equal(calls[1].values[12], "Follow up");
  assert.equal(calls[1].values[13], 4);
});

test("edit cannot reassign resident; delete requires confirmation and authorization", async () => {
  const { actions, calls } = actionsWith({ originalResident: 9 });
  const result = await actions.updateChildRecord(4, {}, form());
  assert.ok(result.errors.resident_id);
  const data = new FormData();
  data.set("id", "4");
  await assert.rejects(actions.deleteChildRecord(data), /must be confirmed/);
  data.set("confirmed", "yes");
  await assert.rejects(actions.deleteChildRecord(data), /redirect:\/child-health/);
  assert.match(calls[1].sql, /WHERE id = \?$/);
  assert.equal(calls[1].values[0], 4);
  const denied = actionsWith({ session: { role: "Other" } });
  await assert.rejects(denied.actions.createChildRecord({}, form()));
  assert.equal(denied.calls.length, 0);
});
