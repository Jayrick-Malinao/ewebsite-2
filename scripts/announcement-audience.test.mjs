import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import ts from "typescript";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
function load(file, modules = {}) {
  const exports = {};
  const source = fs.readFileSync(path.join(root, "src", "features", file), "utf8");
  vm.runInNewContext(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText, { exports, require: (name) => {
    if (!(name in modules)) throw new Error(`Unexpected dependency ${name}`);
    return modules[name];
  } });
  return exports;
}
const types = load("residents/types.ts");
const residents = load("residents/validation.ts", { "@/features/residents/types": types });
const audience = load("announcements/audience.ts", { "@/features/residents/validation": residents });
function resident(id, overrides = {}) {
  return { id, household_id: null, household_code: null, is_household_head: 0, first_name: `Person${id}`, middle_name: null, last_name: "Test", suffix: null, birth_date: "2000-01-01", contact_number: "09123456789", senior: 0, maternal: 0, immunized: 0, ...overrides };
}
const dataset = [
  resident(1, { household_id: 1, household_code: "HH-1", is_household_head: 1, senior: 1, birth_date: "1950-01-01" }),
  resident(2, { household_id: 1, household_code: "HH-1", birth_date: "2021-12-21", maternal: 1, immunized: 1 }),
  resident(3, { household_id: 2, household_code: "HH-2", is_household_head: 1, contact_number: "invalid" }),
  resident(4, { household_id: 2, household_code: "HH-2", birth_date: "2027-01-01" }),
  resident(5, { contact_number: "09123456789" }),
  resident(6, { contact_number: "09187654321" }),
];
const input = (target, values = {}) => ({ target, ids: [], minAge: "", maxAge: "", ...values });
test("target validation rejects invalid selections and age ranges", () => {
  assert.ok(audience.audienceError(input("specific")));
  assert.ok(audience.audienceError(input("specific", { ids: ["1", "1"] })));
  assert.ok(audience.audienceError(input("age_bracket", { minAge: "10", maxAge: "9" })));
  assert.ok(audience.audienceError(input("age_bracket", { minAge: "0", maxAge: "256" })));
  assert.equal(audience.audienceError(input("age_bracket", { minAge: "0", maxAge: "5" })), "");
});
test("preview identity changes with audience criteria but not selection order", () => {
  assert.equal(audience.audienceKey(input("specific", { ids: ["2", "1"] })), audience.audienceKey(input("specific", { ids: ["1", "2"] })));
  assert.notEqual(audience.audienceKey(input("general")), audience.audienceKey(input("senior")));
  assert.notEqual(audience.audienceKey(input("age_bracket", { minAge: "1", maxAge: "5" })), audience.audienceKey(input("age_bracket", { minAge: "1", maxAge: "6" })));
});
test("preview requires authorization before reading resident data", async () => {
  let queried = false;
  const action = load("announcements/audience-actions.ts", {
    "next/navigation": { redirect: () => { throw new Error("redirect"); } },
    "@/lib/session": { getSession: async () => ({ role: "unauthorized" }) },
    "@/lib/dates": { manilaToday: () => "2026-12-21" },
    "./audience": audience,
    "./audience-queries": { activeAudienceResidents: async () => { queried = true; return []; } },
  });
  await assert.rejects(action.previewAudience({}, new FormData()), /not authorized/);
  assert.equal(queried, false);
});
test("general audiences use active household heads and deduplicate numbers", () => {
  const preview = audience.resolveAudience(input("general"), dataset, "2026-12-21");
  assert.equal(preview.residents.length, 6);
  assert.equal(preview.households, 2);
  assert.deepEqual(Array.from(preview.recipients), ["Person1 Test", "Person6 Test"]);
});
test("direct targets use household head contacts but label qualifying residents", () => {
  const preview = audience.resolveAudience(input("specific", { ids: ["1", "2"] }), dataset, "2026-12-21");
  assert.equal(preview.residents.length, 2);
  assert.deepEqual(Array.from(preview.recipients), ["Person1 Test"]);
  const maternal = audience.resolveAudience(input("maternal_care"), dataset, "2026-12-21");
  assert.deepEqual(Array.from(maternal.recipients), ["Person2 Test"]);
  assert.equal(audience.resolveAudience(input("immunization"), dataset, "2026-12-21").residents.length, 1);
});
test("age groups exclude future dates and apply inclusive boundaries", () => {
  assert.deepEqual(Array.from(audience.resolveAudience(input("children"), dataset, "2026-12-21").residents), ["Person2 Test"]);
  assert.deepEqual(Array.from(audience.resolveAudience(input("age_bracket", { minAge: "76", maxAge: "76" }), dataset, "2026-12-21").residents), ["Person1 Test"]);
  assert.equal(audience.resolveAudience(input("senior"), dataset, "2026-12-21").residents.length, 1);
});
