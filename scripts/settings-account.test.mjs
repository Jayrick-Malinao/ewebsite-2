import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import ts from "typescript";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
function load(file, modules = {}) {
  const source = fs.readFileSync(path.join(root, "src", "features", file), "utf8");
  const exports = {};
  vm.runInNewContext(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true } }).outputText, { exports, TextEncoder, process: { env: { LARAVEL_SETTINGS_CACHE_KEY: "laravel-cache-system_settings" } }, require: (name) => {
    if (!(name in modules)) throw new Error(`Unexpected dependency ${name}`);
    return modules[name];
  } });
  return exports;
}
const staff = load("users/validation.ts");
const validation = load("settings/validation.ts", { "@/features/users/validation": staff });
const residentTypes = load("residents/types.ts");
const residentValidation = load("residents/validation.ts", { "@/features/residents/types": residentTypes });
const systemValidation = load("settings/system-validation.ts", { "@/features/residents/validation": residentValidation });
function form(values) {
  const result = new FormData();
  for (const [key, value] of Object.entries(values)) result.set(key, value);
  return result;
}
function actionsWith({ role = "System Administrator", passwordMatches = true, duplicate = false } = {}) {
  const calls = [];
  const connection = {
    async beginTransaction() { calls.push("begin"); },
    async execute(sql, params) { calls.push({ sql, params: Array.from(params || []) }); return sql.startsWith("SELECT") ? [[{ password: "hash" }]] : [{ affectedRows: 1 }]; },
    async query(sql) { calls.push({ sql }); return [[]]; },
    async commit() { calls.push("commit"); },
    async rollback() { calls.push("rollback"); },
    release() { calls.push("release"); },
  };
  const actions = load("settings/actions.ts", {
    bcryptjs: { hash: async () => "new-hash" },
    "next/cache": { revalidatePath() {} },
    "next/headers": { headers: async () => ({ get: () => null }) },
    "next/navigation": { redirect(value) { throw new Error(`redirect:${value}`); } },
    "@/lib/db": { pool: {
      async execute(sql, params) {
        calls.push({ sql, params: Array.from(params) });
        if (duplicate) throw Object.assign(new Error("duplicate"), { code: "ER_DUP_ENTRY" });
        return [{ affectedRows: 1 }];
      },
      async getConnection() { return connection; },
    } },
    "@/lib/auth": { verifyPassword: async () => passwordMatches },
    "@/lib/session": { getSession: async () => ({ userId: 7, role }) },
    "@/features/users/validation": staff,
    "./validation": validation,
    "./system-validation": systemValidation,
  });
  return { actions, calls };
}
const profile = { first_name: "Ana", middle_name: "", last_name: "Cruz", email: "ANA@example.com" };
const password = { current_password: "current", password: "new-password", password_confirmation: "new-password" };

test("account validation rejects overlong names and bcrypt passwords", () => {
  assert.ok(validation.validateProfile({ ...profile, first_name: "A".repeat(200), last_name: "B".repeat(60) }).first_name);
  assert.ok(validation.validatePassword({ ...password, password: "é".repeat(37), password_confirmation: "é".repeat(37) }).password);
  assert.ok(validation.validatePassword({ ...password, password_confirmation: "different" }).password_confirmation);
});
test("profile saves only the current administrator and handles duplicate email", async () => {
  const { actions, calls } = actionsWith();
  assert.equal((await actions.updateProfile({}, form(profile))).success, true);
  assert.match(calls[0].sql, /WHERE id = \? AND role = 'System Administrator'/);
  assert.deepEqual(calls[0].params, ["Ana Cruz", "ana@example.com", 7]);
  const duplicate = actionsWith({ duplicate: true });
  assert.ok((await duplicate.actions.updateProfile({}, form(profile))).errors.email);
});
test("password changes require the current password and use a locked transaction", async () => {
  const wrong = actionsWith({ passwordMatches: false });
  assert.ok((await wrong.actions.updatePassword({}, form(password))).errors.current_password);
  assert.ok(wrong.calls.includes("rollback"));
  assert.ok(!wrong.calls.some((item) => item.sql?.startsWith("UPDATE")));
  const valid = actionsWith();
  assert.equal((await valid.actions.updatePassword({}, form(password))).success, true);
  assert.ok(valid.calls.some((item) => item.sql?.includes("FOR UPDATE")));
  assert.ok(valid.calls.includes("commit"));
});
test("settings require confirmation and atomically invalidate only the configured cache key", async () => {
  const values = { ...systemValidation.SETTING_DEFAULTS, health_center_name: "Health Center", barangay: "Esperanza", municipality: "Pilar", province: "Sorsogon", health_center_address: "Esperanza", contact_number: "09123456789" };
  const unconfirmed = actionsWith();
  await assert.rejects(unconfirmed.actions.updateSystemSettings({}, form(values)), /must be confirmed/);
  assert.equal(unconfirmed.calls.length, 0);
  const saved = actionsWith();
  assert.equal((await saved.actions.updateSystemSettings({}, form({ ...values, confirmed: "yes" }))).success, true);
  assert.equal(saved.calls.filter((item) => item.sql?.startsWith("INSERT INTO system_settings")).length, 13);
  const contact = saved.calls.find((item) => item.params?.[0] === "contact_number");
  assert.equal(contact.params[1], "639123456789");
  const cache = saved.calls.find((item) => item.sql?.startsWith("DELETE FROM cache"));
  assert.deepEqual(cache.params, ["laravel-cache-system_settings"]);
  assert.ok(saved.calls.includes("commit"));
});
test("settings reject invalid fields before any write", async () => {
  const invalid = actionsWith();
  const result = await invalid.actions.updateSystemSettings({}, form({ ...systemValidation.SETTING_DEFAULTS, confirmed: "yes", event_reminder_days: "31", timezone: "not-a-zone" }));
  assert.ok(result.errors.health_center_name);
  assert.ok(result.errors.event_reminder_days);
  assert.ok(result.errors.timezone);
  assert.equal(invalid.calls.length, 0);
});
test("other roles cannot change administrator account", async () => {
  const denied = actionsWith({ role: "Official" });
  await assert.rejects(denied.actions.updateProfile({}, form(profile)), /not authorized/);
  await assert.rejects(denied.actions.updatePassword({}, form(password)), /not authorized/);
  assert.equal(denied.calls.length, 0);
});
