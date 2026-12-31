import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import ts from "typescript";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
function compile(file) {
  return ts.transpileModule(fs.readFileSync(path.join(root, "src", "features", "households", file), "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2017 } }).outputText;
}
const residents = {
  CIVIL_STATUSES: ["Single", "Married", "Widowed", "Separated", "Divorced"],
  PUROKS: ["Purok 1", "Purok 2", "Purok 3", "Purok 4", "Purok 5", "Purok 6"],
  normalizePhilippineMobileNumber(value) { const digits = value.replace(/\D/g, ""); return digits.startsWith("09") ? `63${digits.slice(1)}` : digits; },
  barangayAddress(value) { return `${value}, Esperanza, Pilar, Sorsogon`; },
};
const validation = {};
vm.runInNewContext(compile("validation.ts"), { exports: validation, require: () => residents });
function actionsWith({ session = { role: "Health Worker" }, failMember = false } = {}) {
  const calls = [];
  let inserted = 0;
  const connection = {
    async beginTransaction() { calls.push({ operation: "begin" }); },
    async commit() { calls.push({ operation: "commit" }); },
    async rollback() { calls.push({ operation: "rollback" }); },
    release() { calls.push({ operation: "release" }); },
    async query(sql) { calls.push({ sql }); return [[{ id: 8 }]]; },
    async execute(sql, values) {
      calls.push({ sql, values: Array.from(values) });
      if (sql.startsWith("SELECT id FROM households")) return [[]];
      if (sql.startsWith("INSERT INTO households")) return [{ insertId: 9 }];
      if (sql.startsWith("INSERT INTO residents") && ++inserted === 2 && failMember) throw new Error("member failed");
      return [{ affectedRows: 1 }];
    },
  };
  const modules = {
    "next/cache": { revalidatePath() {} },
    "next/navigation": { redirect(value) { throw new Error(`redirect:${value}`); } },
    "@/lib/db": { pool: { async getConnection() { return connection; } } },
    "@/lib/session": { getSession: async () => session },
    "@/lib/dates": { manilaToday: () => "2026-12-21" },
    "@/features/residents/validation": residents,
    "./validation": validation,
  };
  const actions = {};
  vm.runInNewContext(compile("actions.ts"), { exports: actions, require: (name) => {
    if (!(name in modules)) throw new Error(`Unexpected dependency ${name}`);
    return modules[name];
  } });
  return { actions, calls };
}
function form() {
  const data = new FormData();
  for (const [field, value] of Object.entries({ confirmed: "yes", member_count: "1", purok: "Purok 1", status: "Active", contact_number: "0918-7111-344" })) data.set(field, value);
  const head = { first_name: "Ana", middle_name: "", last_name: "Cruz", birth_date: "1980-01-01", gender: "Female", civil_status: "Married" };
  const member = { first_name: "Juan", middle_name: "", last_name: "Cruz", birth_date: "2010-01-01", gender: "Male", civil_status: "Single", relationship_to_head: "Son", purok: "Purok 2", status: "Active" };
  for (const [field, value] of Object.entries(head)) data.set(`head.${field}`, value);
  for (const [field, value] of Object.entries(member)) data.set(`members.0.${field}`, value);
  return data;
}
test("household validates head, members and total head name length", () => {
  const head = { ...validation.emptyPerson(), first_name: "Ana", last_name: "Cruz", birth_date: "1980-01-01", gender: "Female", civil_status: "Married" };
  const member = { ...head, first_name: "Juan", purok: "Purok 2", relationship_to_head: "Son" };
  const values = { purok: "Purok 1", status: "Active", contact_number: "0918-7111-344", head, members: [member] };
  assert.equal(validation.hasHouseholdErrors(validation.validateHousehold(values, "2026-12-21")), false);
  const errors = validation.validateHousehold({ ...values, head: { ...head, first_name: "A".repeat(200), last_name: "B".repeat(100) }, members: [{ ...member, birth_date: "2026-12-22" }] }, "2026-12-21");
  assert.ok(errors.household.head_name);
  assert.ok(errors.members[0].birth_date);
});
test("creation writes a household, head and family member in one transaction", async () => {
  const { actions, calls } = actionsWith();
  await assert.rejects(actions.createHousehold({}, form()), /redirect:\/households/);
  const household = calls.find((entry) => entry.sql?.startsWith("INSERT INTO households"));
  assert.equal(household.values[0], "HH-000009");
  assert.equal(household.values[3], "639187111344");
  const people = calls.filter((entry) => entry.sql?.includes("INSERT INTO residents"));
  assert.equal(people.length, 2);
  assert.equal(people[0].values[1], 1);
  assert.equal(people[1].values[2], "Son");
  assert.equal(people[1].values[11], "Purok 2, Esperanza, Pilar, Sorsogon");
  assert.equal(calls.at(-2).operation, "commit");
});
test("family failure rolls back; confirmation and authorization are required", async () => {
  const failed = actionsWith({ failMember: true });
  await assert.rejects(failed.actions.createHousehold({}, form()), /member failed/);
  assert.equal(failed.calls.at(-2).operation, "rollback");
  const { actions, calls } = actionsWith();
  const unconfirmed = form(); unconfirmed.delete("confirmed");
  await assert.rejects(actions.createHousehold({}, unconfirmed), /must be confirmed/);
  assert.equal(calls.length, 0);
  const denied = actionsWith({ session: { role: "Other" } });
  await assert.rejects(denied.actions.createHousehold({}, form()));
  assert.equal(denied.calls.length, 0);
});
