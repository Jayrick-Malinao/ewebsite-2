"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "@/lib/db";
import { verifyPassword } from "@/lib/auth";
import { getSession } from "@/lib/session";
import { staffName } from "@/features/users/validation";
import { readPassword, readProfile, validatePassword, validateProfile, type AccountState } from "./validation";
import { SETTING_FIELDS, readSettings, validateSettings, type SettingsState } from "./system-validation";

async function admin() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "System Administrator") throw new Error("You are not authorized to manage this account.");
  return session;
}

export async function updateSystemSettings(_previous: SettingsState, form: FormData): Promise<SettingsState> {
  const session = await admin();
  if (form.get("confirmed") !== "yes") throw new Error("Updating system settings must be confirmed.");
  const cacheKey = process.env.LARAVEL_SETTINGS_CACHE_KEY;
  if (!cacheKey || !cacheKey.endsWith("system_settings") || cacheKey.length > 255) throw new Error("The Laravel settings cache key is not configured.");
  const values = readSettings(form);
  const errors = validateSettings(values);
  if (Object.keys(errors).length) return { errors, message: "Please correct the highlighted fields." };
  const request = await headers();
  const ip = (request.get("x-forwarded-for")?.split(",")[0]?.trim() || request.get("x-real-ip"))?.slice(0, 45) ?? null;
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [existing] = await connection.query<(RowDataPacket & { key: string; value: string | null; type: string })[]>(
      `SELECT \`key\`, \`value\`, \`type\` FROM system_settings WHERE \`key\` IN (${SETTING_FIELDS.map(() => "?").join(", ")}) FOR UPDATE`,
      [...SETTING_FIELDS],
    );
    const previous = new Map(existing.map((row) => [row.key, row]));
    const changed: string[] = [];
    for (const field of SETTING_FIELDS) {
      const type = field === "event_reminders_enabled" ? "boolean" : field === "records_per_page" || field === "event_reminder_days" ? "integer" : "string";
      const group = SETTING_FIELDS.indexOf(field) <= 6 ? "health_center" : SETTING_FIELDS.indexOf(field) <= 10 ? "preferences" : "notifications";
      const value = values[field];
      const old = previous.get(field);
      if (!old || old.value !== value || old.type !== type) changed.push(field);
      await connection.execute(
        "INSERT INTO system_settings (`key`, `value`, `group`, `type`, created_at, updated_at) VALUES (?, ?, ?, ?, NOW(), NOW()) ON DUPLICATE KEY UPDATE `value` = VALUES(`value`), `group` = VALUES(`group`), `type` = VALUES(`type`), updated_at = NOW()",
        [field, value, group, type],
      );
    }
    await connection.execute("DELETE FROM cache WHERE `key` = ?", [cacheKey]);
    if (changed.length) {
      await connection.execute(
        "INSERT INTO audit_logs (user_id, action, module, description, ip_address, user_agent, created_at, updated_at) VALUES (?, 'updated', 'System Settings', ?, ?, ?, NOW(), NOW())",
        [session.userId, `System settings updated: ${changed.join(", ")}.`, ip, request.get("user-agent")],
      );
    }
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
  revalidatePath("/settings");
  return { errors: {}, message: "System settings updated successfully.", success: true };
}

export async function updateProfile(_previous: AccountState, form: FormData): Promise<AccountState> {
  const session = await admin();
  const values = readProfile(form);
  const errors = validateProfile(values);
  if (Object.keys(errors).length) return { errors, message: "Please correct the highlighted fields." };
  const name = staffName({ ...values, role: "Official", password: "", password_confirmation: "" });
  try {
    const [result] = await pool.execute<ResultSetHeader>(
      "UPDATE users SET name = ?, email = ?, updated_at = NOW() WHERE id = ? AND role = 'System Administrator' AND (status IS NULL OR TRIM(status) = '' OR LOWER(TRIM(status)) = 'active')",
      [name, values.email, session.userId],
    );
    if (!result.affectedRows) throw new Error("The administrator account is no longer active.");
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "ER_DUP_ENTRY") return { errors: { email: "The email has already been taken." }, message: "Please correct the highlighted fields." };
    throw error;
  }
  revalidatePath("/settings");
  return { errors: {}, message: "Your profile has been updated.", success: true };
}

export async function updatePassword(_previous: AccountState, form: FormData): Promise<AccountState> {
  const session = await admin();
  const values = readPassword(form);
  const errors = validatePassword(values);
  if (Object.keys(errors).length) return { errors, message: "Please correct the highlighted fields." };
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [rows] = await connection.execute<(RowDataPacket & { password: string })[]>(
      "SELECT password FROM users WHERE id = ? AND role = 'System Administrator' AND (status IS NULL OR TRIM(status) = '' OR LOWER(TRIM(status)) = 'active') FOR UPDATE",
      [session.userId],
    );
    if (!rows[0]) throw new Error("The administrator account is no longer active.");
    if (!await verifyPassword(values.current_password, rows[0].password)) {
      await connection.rollback();
      return { errors: { current_password: "The current password is incorrect." }, message: "Please correct the highlighted fields." };
    }
    const hash = await bcrypt.hash(values.password, 12);
    await connection.execute("UPDATE users SET password = ?, updated_at = NOW() WHERE id = ?", [hash, session.userId]);
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
  return { errors: {}, message: "Your password has been changed.", success: true };
}
