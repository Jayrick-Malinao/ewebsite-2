import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import ts from "typescript";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = fs.readFileSync(path.join(root, "src", "features", "schedule", "calendar.ts"), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const exportsObject = {};
vm.runInNewContext(compiled, { exports: exportsObject });

test("calendar includes leap day and complete Sunday-to-Saturday weeks", () => {
  const grid = exportsObject.calendarGrid("2024-02");
  assert.equal(grid.length % 7, 0);
  assert.equal(grid[0].date, "2024-01-28");
  assert.equal(grid.at(-1).date, "2024-03-02");
  assert.equal(grid.filter((item) => item.inMonth).length, 29);
  assert.ok(grid.some((item) => item.date === "2024-02-29" && item.inMonth));
});

test("month navigation crosses years and rejects invalid input", () => {
  assert.equal(exportsObject.shiftCalendarMonth("2026-12", 1), "2027-01");
  assert.equal(exportsObject.shiftCalendarMonth("2026-01", -1), "2025-12");
  assert.equal(exportsObject.validCalendarMonth("2026-13"), false);
  assert.equal(exportsObject.validCalendarMonth("2026-00"), false);
  assert.equal(exportsObject.validCalendarMonth("bad"), false);
});
