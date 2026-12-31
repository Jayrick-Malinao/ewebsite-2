import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import ts from "typescript";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
function load(file, require) {
  const source = fs.readFileSync(path.join(root, "src", "features", "audit-logs", file), "utf8");
  const exports = {};
  vm.runInNewContext(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText, { exports, require });
  return exports;
}
const { auditFilterError } = load("validation.ts");
const empty = { search: "", action: "", module: "", date_from: "", date_to: "" };
test("validates audit filters and date range", () => {
  assert.equal(auditFilterError({ ...empty, date_from: "2024-02-29", date_to: "2024-03-01" }), null);
  assert.ok(auditFilterError({ ...empty, date_from: "2023-02-29" }));
  assert.ok(auditFilterError({ ...empty, date_from: "2024-03-01", date_to: "2024-02-29" }));
  assert.ok(auditFilterError({ ...empty, search: "a".repeat(256) }));
  assert.ok(auditFilterError({ ...empty, module: "a".repeat(101) }));
});
test("parameterizes all filters and uses twenty-row pagination", async () => {
  const calls = [];
  const pool = { query: async (sql, params) => {
    calls.push({ sql, params: Array.from(params || []) });
    if (sql.includes("COUNT(*)")) return [[{ total: 0 }]];
    return [[]];
  } };
  const { getAuditLogs } = load("queries.ts", (name) => {
    if (name === "server-only") return {};
    if (name === "@/lib/db") return { pool };
    throw new Error(`Unexpected dependency ${name}`);
  });
  await getAuditLogs({ search: "' OR 1=1", action: "login", module: "Users", date_from: "2024-01-01", date_to: "2024-02-01" }, 3);
  const rows = calls.find((call) => call.sql.includes("LIMIT ? OFFSET ?"));
  assert.ok(rows);
  assert.ok(!rows.sql.includes("' OR 1=1"));
  assert.deepEqual(rows.params, [...Array(6).fill("%' OR 1=1%"), "login", "Users", "2024-01-01", "2024-02-01", 20, 40]);
  assert.equal(calls.length, 4);
});
