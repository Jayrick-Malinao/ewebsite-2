import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import ts from "typescript";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
function compile(file) {
  const source = fs.readFileSync(path.join(root, "src", "features", "immunizations", file), "utf8");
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
      return [{ affectedRows: 1 }];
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
  for (const [key, value] of Object.entries({ resident_id: "8", vaccine_name: "BCG", ...values })) data.set(key, value);
  return data;
}

test("eligibility uses inclusive one-year and six-week boundaries", () => {
  const range = validation.eligibilityRange("2026-12-21");
  assert.equal(range.earliest, "2025-12-21");
  assert.equal(range.latest, "2026-11-09");
  const leap = validation.eligibilityRange("2024-02-29");
  assert.equal(leap.earliest, "2023-03-01");
  assert.equal(leap.latest, "2024-01-18");
});

test("immunization validates dates, dose and required vaccine", () => {
  const base = { ...validation.emptyImmunizationValues(), resident_id: "8", vaccine_name: "BCG", date_administered: "2026-12-20" };
  assert.equal(Object.keys(validation.validateImmunization(base, "edit", "2026-12-21")).length, 0);
  assert.ok(validation.validateImmunization({ ...base, vaccine_name: "" }, "create", "2026-12-21").vaccine_name);
  assert.ok(validation.validateImmunization({ ...base, date_administered: "2026-12-22" }, "edit", "2026-12-21").date_administered);
  assert.ok(validation.validateImmunization({ ...base, next_dose_date: "2026-02-30" }, "edit", "2026-12-21").next_dose_date);
  assert.ok(validation.validateImmunization({ ...base, next_dose_date: "2026-12-19" }, "edit", "2026-12-21").next_dose_date);
  assert.ok(validation.validateImmunization({ ...base, dose_number: "x".repeat(101) }, "edit", "2026-12-21").dose_number);
});

test("create checks eligibility and records today's date", async () => {
  const { actions, calls } = actionsWith();
  await assert.rejects(actions.createImmunization({}, form({ date_administered: "2000-01-01" })), /redirect:\/immunizations/);
  assert.deepEqual(calls[0].values, [8, "2025-12-21", "2026-11-09"]);
  assert.equal(calls[1].values[4], "2026-12-21");
  const ineligible = actionsWith({ eligible: false });
  const result = await ineligible.actions.createImmunization({}, form());
  assert.ok(result.errors.resident_id);
  assert.equal(ineligible.calls.length, 1);
});

test("edit cannot reassign resident; delete requires confirmation and authorization", async () => {
  const { actions, calls } = actionsWith({ originalResident: 9 });
  const result = await actions.updateImmunization(4, {}, form({ date_administered: "2026-12-20" }));
  assert.ok(result.errors.resident_id);
  assert.equal(calls.length, 1);
  const data = new FormData();
  data.set("id", "4");
  await assert.rejects(actions.deleteImmunization(data), /must be confirmed/);
  data.set("confirmed", "yes");
  await assert.rejects(actions.deleteImmunization(data), /redirect:\/immunizations/);
  assert.match(calls[1].sql, /WHERE id = \?$/);
  assert.equal(calls[1].values[0], 4);
  const denied = actionsWith({ session: { role: "Other" } });
  await assert.rejects(denied.actions.createImmunization({}, form()));
  assert.equal(denied.calls.length, 0);
});
