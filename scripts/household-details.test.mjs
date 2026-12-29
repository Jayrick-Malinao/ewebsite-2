import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import ts from "typescript";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = fs.readFileSync(path.join(root, "src", "features", "households", "queries.ts"), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;

function queriesWith(responses) {
  const calls = [];
  const exportsObject = {};
  vm.runInNewContext(compiled, {
    exports: exportsObject,
    require(name) {
      if (name === "server-only") return {};
      if (name === "@/lib/db") return { pool: { query: async (sql, params) => {
        calls.push({ sql, params });
        return [responses.shift()];
      } } };
      throw new Error(`Unexpected dependency ${name}`);
    },
  });
  return { queries: exportsObject, calls };
}

test("household details include only the selected household and its members", async () => {
  const household = { id: 5, household_code: "HH-5" };
  const members = [{ id: 12, is_household_head: 1 }, { id: 14, is_household_head: 0 }];
  const { queries, calls } = queriesWith([[household], members]);
  const result = await queries.getHousehold(5);
  assert.equal(result.household, household);
  assert.equal(result.members, members);
  assert.deepEqual(Array.from(calls[0].params), [5]);
  assert.deepEqual(Array.from(calls[1].params), [5]);
});

test("missing household does not load members", async () => {
  const { queries, calls } = queriesWith([[]]);
  assert.equal(await queries.getHousehold(99), null);
  assert.equal(calls.length, 1);
});
