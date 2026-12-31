import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import ts from "typescript";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
function compile(file) {
  return ts.transpileModule(fs.readFileSync(path.join(root, "src", "features", "senior-citizens", file), "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2017 } }).outputText;
}
const validation = {};
vm.runInNewContext(compile("validation.ts"), { exports: validation, TextEncoder });
function actionsWith({ session = { role: "Health Worker" }, eligible = true, existing = false, idUsed = false } = {}) {
  const calls = [];
  async function execute(sql, values) {
    calls.push({ sql, values: Array.from(values) });
    if (sql.startsWith("SELECT id FROM residents")) return [eligible ? [{ id: 8 }] : []];
    if (sql.startsWith("SELECT id FROM senior_citizens WHERE resident_id")) return [existing ? [{ id: 1 }] : []];
    if (sql.startsWith("SELECT id FROM senior_citizens WHERE osca_id_number")) return [idUsed ? [{ id: 1 }] : []];
    return [{ affectedRows: 1 }];
  }
  const connection = { execute, async beginTransaction() { calls.push({ operation: "begin" }); }, async commit() { calls.push({ operation: "commit" }); }, async rollback() { calls.push({ operation: "rollback" }); }, release() { calls.push({ operation: "release" }); } };
  const modules = {
    "next/cache": { revalidatePath() {} },
    "next/navigation": { redirect(value) { throw new Error(`redirect:${value}`); } },
    "@/lib/db": { pool: { execute, async getConnection() { return connection; } } },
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
  for (const [key, value] of Object.entries({ resident_id: "8", senior_status: "Active", ...values })) data.set(key, value);
  return data;
}
test("senior validation enforces age boundary and field limits", () => {
  assert.equal(validation.seniorLatestBirth("2026-12-21"), "1966-12-21");
  assert.equal(validation.seniorLatestBirth("2028-02-29"), "1968-02-29");
  const base = { ...validation.emptySeniorValues(), resident_id: "8", senior_status: "Active" };
  assert.equal(Object.keys(validation.validateSenior(base)).length, 0);
  assert.ok(validation.validateSenior({ ...base, blood_type: "invalid" }).blood_type);
  assert.ok(validation.validateSenior({ ...base, osca_id_number: "x".repeat(101) }).osca_id_number);
});
test("create checks eligibility, uniqueness and defaults within a transaction", async () => {
  const { actions, calls } = actionsWith();
  await assert.rejects(actions.createSenior({}, form({ osca_id_number: "S-1", blood_type: "A+" })), /redirect:\/senior-citizens/);
  assert.match(calls[1].sql, /FOR UPDATE/);
  assert.deepEqual(calls[1].values, [8, "1966-12-21"]);
  const insert = calls.find((entry) => entry.sql?.startsWith("INSERT INTO senior_citizens"));
  assert.equal(insert.values[3], "S-1");
  assert.equal(insert.values[4], "2026-12-21");
  assert.match(insert.sql, /0, 0, 0/);
  assert.equal(calls.at(-2).operation, "commit");
});
test("invalid or duplicate resident and ID are rejected before writes", async () => {
  for (const [options, field] of [[{ eligible: false }, "resident_id"], [{ existing: true }, "resident_id"], [{ idUsed: true }, "osca_id_number"]]) {
    const { actions, calls } = actionsWith(options);
    const result = await actions.createSenior({}, form({ osca_id_number: "S-1" }));
    assert.ok(result.errors[field]);
    assert.ok(calls.some((entry) => entry.operation === "rollback"));
    assert.ok(!calls.some((entry) => entry.sql?.startsWith("INSERT")));
  }
});
test("deletion requires explicit confirmation and permission", async () => {
  const { actions, calls } = actionsWith();
  await assert.rejects(actions.deleteSenior(form({ id: "4" })), /must be confirmed/);
  await assert.rejects(actions.deleteSenior(form({ id: "4", confirmed: "yes" })), /redirect/);
  assert.match(calls[0].sql, /^DELETE FROM senior_citizens/);
  const denied = actionsWith({ session: { role: "Other" } });
  await assert.rejects(denied.actions.createSenior({}, form()));
  assert.equal(denied.calls.length, 0);
});
