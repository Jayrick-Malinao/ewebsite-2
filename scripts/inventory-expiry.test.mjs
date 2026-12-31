import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import ts from "typescript";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = fs.readFileSync(path.join(root, "src", "features", "medical-inventory", "expiry.ts"), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const exportsObject = {};
vm.runInNewContext(compiled, { exports: exportsObject });

test("inventory expiry thresholds include today and each boundary", () => {
  const cases = [
    ["2026-12-20", -1, "Expired"],
    ["2026-12-21", 0, "Expired today"],
    ["2026-12-28", 7, "Expires Within 7 Days"],
    ["2026-12-29", 8, "Expires Within 15 Days"],
    ["2027-01-05", 15, "Expires Within 15 Days"],
    ["2027-01-06", 16, "Expires Within 1 Month"],
    ["2027-01-20", 30, "Expires Within 1 Month"],
    ["2027-01-21", 31, "Valid"],
  ];
  for (const [expiry, days, label] of cases) {
    const result = exportsObject.inventoryExpiry(expiry, "2026-12-21");
    assert.equal(result.days, days);
    assert.equal(result.label, label);
  }
});
