import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import ts from "typescript";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
function compile(file) {
  const source = fs.readFileSync(path.join(root, "src", "features", "health-visits", file), "utf8");
  return ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2017 } }).outputText;
}
const validation = {};
vm.runInNewContext(compile("validation.ts"), { exports: validation });

function actionsWith({ session = { role: "Health Worker" }, residentExists = true, affectedRows = 1 } = {}) {
  const calls = [];
  const actions = {};
  const modules = {
    "next/cache": { revalidatePath() {} },
    "next/navigation": { redirect(value) { throw new Error(`redirect:${value}`); } },
    "@/lib/db": { pool: { async execute(sql, values) {
      calls.push({ sql, values: Array.from(values) });
      return [sql.startsWith("SELECT") ? residentExists ? [{ id: 8 }] : [] : { affectedRows }];
    } } },
    "@/lib/session": { getSession: async () => session },
    "./validation": validation,
  };
  vm.runInNewContext(compile("actions.ts"), { exports: actions, require: (name) => {
    if (!(name in modules)) throw new Error(`Unexpected dependency ${name}`);
    return modules[name];
  } });
  return { actions, calls };
}

function form(values = {}) {
  const data = new FormData();
  for (const [key, value] of Object.entries({ resident_id: "8", attended_by: "Anne O'Neil", visit_type: "Follow-up", ...values })) data.set(key, value);
  return data;
}

test("visit validation enforces type, name, length and nonfuture valid Manila date", () => {
  const now = new Date("2026-12-21T05:30:00Z");
  const base = { ...validation.emptyVisitValues(), resident_id: "8", visit_date: "2026-12-21T13:30", attended_by: "Anne O'Neil" };
  assert.equal(Object.keys(validation.validateVisit(base, "edit", now)).length, 0);
  assert.ok(validation.validateVisit({ ...base, visit_date: "2026-12-21T13:31" }, "edit", now).visit_date);
  assert.ok(validation.validateVisit({ ...base, visit_date: "2026-02-30T12:00" }, "edit", now).visit_date);
  assert.ok(validation.validateVisit({ ...base, visit_type: "Unknown" }, "create", now).visit_type);
  assert.ok(validation.validateVisit({ ...base, attended_by: "Doctor 12" }, "create", now).attended_by);
  assert.ok(validation.validateVisit({ ...base, treatment: "x".repeat(5001) }, "create", now).treatment);
});

test("create validates resident and inserts only a valid visit", async () => {
  const { actions, calls } = actionsWith();
  const bad = await actions.createHealthVisit({}, form({ visit_type: "Invalid" }));
  assert.ok(bad.errors.visit_type);
  assert.equal(calls.length, 0);
  await assert.rejects(actions.createHealthVisit({}, form({ chief_complaint: "Fever" })), /redirect:\/health-visits/);
  assert.equal(calls.length, 2);
  assert.match(calls[1].sql, /^INSERT INTO health_visits/);
  assert.equal(calls[1].values[0], 8);
  assert.equal(calls[1].values[2], "Follow-up");
  assert.equal(calls[1].values[3], "Fever");
});

test("missing residents and unauthorized users cannot write", async () => {
  const missing = actionsWith({ residentExists: false });
  const result = await missing.actions.createHealthVisit({}, form());
  assert.ok(result.errors.resident_id);
  assert.equal(missing.calls.length, 1);
  for (const session of [null, { role: "Other" }]) {
    const denied = actionsWith({ session });
    await assert.rejects(denied.actions.createHealthVisit({}, form()));
    assert.equal(denied.calls.length, 0);
  }
});

test("edit and delete target a single valid visit", async () => {
  const { actions, calls } = actionsWith();
  await assert.rejects(actions.updateHealthVisit(42, {}, form({ visit_date: "2025-01-01T10:15" })), /redirect:\/health-visits/);
  assert.match(calls[1].sql, /WHERE id = \?$/);
  assert.equal(calls[1].values.at(-1), 42);
  assert.equal(calls[1].values[1], "2025-01-01 10:15:00");
  const deletion = new FormData();
  deletion.set("id", "42");
  await assert.rejects(actions.deleteHealthVisit(deletion), /must be confirmed/);
  assert.equal(calls.length, 2);
  deletion.set("confirmed", "yes");
  await assert.rejects(actions.deleteHealthVisit(deletion), /redirect:\/health-visits/);
  assert.match(calls[2].sql, /WHERE id = \?$/);
  assert.equal(calls[2].values[0], 42);
});
