import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import ts from "typescript";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = fs.readFileSync(path.join(root, "src", "features", "announcements", "week.ts"), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const exportsObject = {};
vm.runInNewContext(compiled, { exports: exportsObject });

test("announcement week uses Monday through Sunday across year boundaries", () => {
  for (const date of ["2026-12-28", "2027-01-03"]) {
    const bounds = exportsObject.weekBounds(date);
    assert.equal(bounds.start, "2026-12-28");
    assert.equal(bounds.end, "2027-01-04");
  }
});
