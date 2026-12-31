import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import ts from "typescript";
import { TextEncoder } from "node:util";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = fs.readFileSync(path.join(root, "src", "lib", "session-user.ts"), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2017 } }).outputText;

function resolver({ payload = { userId: 7 }, rows = [], badToken = false, dbError = false } = {}) {
  const calls = [];
  const exportsObject = {};
  const modules = {
    jose: { jwtVerify: async () => { if (badToken) throw new Error("invalid token"); return { payload }; } },
    "@/lib/db": { pool: { query: async (sql, params) => { calls.push({ sql, params: Array.from(params) }); if (dbError) throw new Error("database unavailable"); return [rows]; } } },
    "@/lib/auth": { isActive: (status) => !status || status.trim().toLowerCase() === "active" },
  };
  vm.runInNewContext(compiled, { exports: exportsObject, TextEncoder, process: { env: { SESSION_SECRET: "test" } }, require: (name) => {
    if (!(name in modules)) throw new Error(`Unexpected dependency ${name}`);
    return modules[name];
  } });
  return { resolveSession: exportsObject.resolveSession, calls };
}

test("session identity and role come from the current database user", async () => {
  const { resolveSession, calls } = resolver({ payload: { userId: 7, role: "System Administrator" }, rows: [{ id: 7, name: "Staff", email: "staff@example.invalid", role: "Health Worker", status: "active" }] });
  const session = await resolveSession("token");
  assert.equal(session.role, "Health Worker");
  assert.equal(session.name, "Staff");
  assert.deepEqual(calls[0].params, [7]);
});

test("inactive, missing and invalid identities cannot retain a session", async () => {
  for (const options of [{}, { rows: [{ id: 7, role: "Health Worker", status: "inactive" }] }, { rows: [{ id: 7, role: "Unknown", status: "active" }] }, { payload: { userId: 0 } }, { badToken: true }]) {
    assert.equal(await resolver(options).resolveSession("token"), null);
  }
});

test("database errors are not mistaken for invalid sessions", async () => {
  await assert.rejects(resolver({ dbError: true }).resolveSession("token"), /database unavailable/);
});
