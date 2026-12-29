import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import ts from "typescript";
import { TextEncoder } from "node:util";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
function compile(file) {
  const source = fs.readFileSync(path.join(root, "src", "features", "users", file), "utf8");
  return ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2017, esModuleInterop: true } }).outputText;
}
const validation = {};
vm.runInNewContext(compile("validation.ts"), { exports: validation, TextEncoder });

function actionsWith({ session = { userId: 1, role: "System Administrator" }, existing = false, staff = { id: 8, name: "Jane Cruz", email: "old@example.invalid", role: "Health Worker", status: "active" }, auditFails = false } = {}) {
  const calls = [];
  const connection = {
    async beginTransaction() { calls.push({ kind: "begin" }); },
    async commit() { calls.push({ kind: "commit" }); },
    async rollback() { calls.push({ kind: "rollback" }); },
    release() { calls.push({ kind: "release" }); },
    async execute(sql, values) {
      calls.push({ kind: "execute", sql, values: Array.from(values) });
      if (sql.startsWith("SELECT id, name")) return [staff ? [staff] : []];
      if (sql.startsWith("SELECT id FROM users")) return [existing ? [{ id: 99 }] : []];
      if (sql.startsWith("INSERT INTO audit_logs") && auditFails) throw new Error("audit unavailable");
      return [{ insertId: 8, affectedRows: 1 }];
    },
  };
  const modules = {
    bcryptjs: { __esModule: true, default: { hash: async () => "hashed-password" } },
    "next/cache": { revalidatePath() {} },
    "next/headers": { headers: async () => ({ get: () => null }) },
    "next/navigation": { redirect(value) { throw new Error(`redirect:${value}`); } },
    "@/lib/db": { pool: { getConnection: async () => connection } },
    "@/lib/session": { getSession: async () => session },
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
  for (const [key, value] of Object.entries({ first_name: "Jane", last_name: "Cruz", email: "JANE@example.invalid", role: "Health Worker", password: "example-pass", password_confirmation: "example-pass", ...values })) data.set(key, value);
  return data;
}

test("staff validation enforces role, name, confirmation and bcrypt byte limit", () => {
  const values = { ...validation.emptyStaffValues(), first_name: "Jane", last_name: "Cruz", email: "jane@example.invalid", role: "Health Worker", password: "password1", password_confirmation: "password1" };
  assert.equal(Object.keys(validation.validateStaff(values, "create")).length, 0);
  assert.ok(validation.validateStaff({ ...values, role: "System Administrator" }, "create").role);
  assert.ok(validation.validateStaff({ ...values, first_name: "O'Neil" }, "create").first_name);
  assert.equal(validation.validateStaff({ ...values, first_name: "O'Neil" }, "edit").first_name, undefined);
  assert.ok(validation.validateStaff({ ...values, password_confirmation: "different" }, "create").password);
  assert.ok(validation.validateStaff({ ...values, password: "é".repeat(37), password_confirmation: "é".repeat(37) }, "create").password);
});

test("create writes hashed password and audits without credentials", async () => {
  const { actions, calls } = actionsWith();
  await assert.rejects(actions.createStaff({}, form()), /redirect:\/users/);
  const insert = calls.find((call) => call.sql?.startsWith("INSERT INTO users"));
  const audit = calls.find((call) => call.sql?.startsWith("INSERT INTO audit_logs"));
  assert.equal(insert.values[1], "jane@example.invalid");
  assert.equal(insert.values[2], "hashed-password");
  assert.ok(!JSON.stringify(audit.values).includes("password"));
  assert.ok(calls.some((call) => call.kind === "commit"));
});

test("duplicates and audit failures roll back account changes", async () => {
  const duplicate = actionsWith({ existing: true });
  const result = await duplicate.actions.createStaff({}, form());
  assert.ok(result.errors.email);
  assert.ok(duplicate.calls.some((call) => call.kind === "rollback"));
  assert.ok(!duplicate.calls.some((call) => call.sql?.startsWith("INSERT INTO users")));
  const failure = actionsWith({ auditFails: true });
  await assert.rejects(failure.actions.createStaff({}, form()), /audit unavailable/);
  assert.ok(failure.calls.some((call) => call.kind === "rollback"));
  assert.ok(!failure.calls.some((call) => call.kind === "commit"));
});

test("unauthorized or protected users cannot be modified", async () => {
  for (const session of [null, { userId: 2, role: "Official" }]) {
    const denied = actionsWith({ session });
    await assert.rejects(denied.actions.createStaff({}, form()));
    assert.equal(denied.calls.length, 0);
  }
  const protectedUser = actionsWith({ staff: null });
  await assert.rejects(protectedUser.actions.updateStaff(1, {}, form({ password: "", password_confirmation: "" })), /no longer exists/);
  assert.match(protectedUser.calls.find((call) => call.sql?.startsWith("SELECT id, name")).sql, /role IN/);
  assert.ok(protectedUser.calls.some((call) => call.kind === "rollback"));
});

test("status and deletion actions require confirmation and target one staff account", async () => {
  const { actions, calls } = actionsWith();
  const data = new FormData();
  data.set("id", "8");
  await assert.rejects(actions.changeStaffStatus(data), /must be confirmed/);
  await assert.rejects(actions.deleteStaff(data), /must be confirmed/);
  assert.equal(calls.length, 0);
  data.set("confirmed", "yes");
  await assert.rejects(actions.changeStaffStatus(data), /redirect:\/users/);
  const update = calls.find((call) => call.sql?.startsWith("UPDATE users SET status"));
  assert.deepEqual(update.values, ["inactive", 8]);
  await assert.rejects(actions.deleteStaff(data), /redirect:\/users/);
  const deletion = calls.find((call) => call.sql?.startsWith("DELETE FROM users"));
  assert.deepEqual(deletion.values, [8]);
});
