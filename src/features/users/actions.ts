"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import type { PoolConnection } from "mysql2/promise";
import { pool } from "@/lib/db";
import { getSession } from "@/lib/session";
import { clearUsersNotice, setUsersNotice } from "./notice";
import { readStaffValues, staffName, validateStaff, type StaffState } from "./validation";

type Staff = RowDataPacket & { id: number; name: string; email: string; role: string; status: string };

async function admin() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "System Administrator") throw new Error("You are not authorized to manage staff accounts.");
  return session;
}

function validId(value: number): boolean {
  return Number.isSafeInteger(value) && value > 0;
}

async function audit(connection: PoolConnection, userId: number, action: string, staff: Pick<Staff, "id">, description: string, before: object | null, after: object | null) {
  const request = await headers();
  const forwarded = request.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || request.get("x-real-ip");
  await connection.execute(
    `INSERT INTO audit_logs (user_id, action, module, auditable_type, auditable_id, description, old_values, new_values, ip_address, user_agent, created_at, updated_at)
     VALUES (?, ?, 'Users', ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
    [userId, action, "App\\Models\\User", staff.id, description, before ? JSON.stringify(before) : null, after ? JSON.stringify(after) : null, ip?.slice(0, 45) ?? null, request.get("user-agent")],
  );
}

async function saveStaff(id: number | null, form: FormData): Promise<StaffState> {
  const session = await admin();
  if (id !== null && !validId(id)) throw new Error("Invalid staff account.");
  const values = readStaffValues(form);
  const errors = validateStaff(values, id === null ? "create" : "edit");
  if (Object.keys(errors).length) return { errors, message: "Please review and correct the form errors." };
  const name = staffName(values);
  const hash = values.password ? await bcrypt.hash(values.password, 12) : null;
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    let old: Staff | undefined;
    if (id !== null) {
      const [rows] = await connection.execute<Staff[]>("SELECT id, name, email, role, status FROM users WHERE id = ? AND role IN ('Health Worker', 'Official') FOR UPDATE", [id]);
      old = rows[0];
      if (!old) throw new Error("The staff account no longer exists.");
    }
    const [existing] = await connection.execute<RowDataPacket[]>("SELECT id FROM users WHERE email = ? AND id <> ? LIMIT 1", [values.email, id ?? 0]);
    if (existing.length) {
      await connection.rollback();
      return { errors: { email: "The email has already been taken." }, message: "Please review and correct the form errors." };
    }
    if (id === null) {
      if (!hash) throw new Error("A password is required.");
      const [result] = await connection.execute<ResultSetHeader>(
        "INSERT INTO users (name, email, password, role, status, created_at, updated_at) VALUES (?, ?, ?, ?, 'active', NOW(), NOW())",
        [name, values.email, hash, values.role],
      );
      const staff = { id: result.insertId };
      await audit(connection, session.userId, "created", staff, `Staff account created: ${name} (${values.role}).`, null,
        { name, email: values.email, role: values.role, status: "active" });
    } else {
      if (!old) throw new Error("The staff account no longer exists.");
      if (hash) await connection.execute("UPDATE users SET name = ?, email = ?, role = ?, password = ?, updated_at = NOW() WHERE id = ?", [name, values.email, values.role, hash, id]);
      else await connection.execute("UPDATE users SET name = ?, email = ?, role = ?, updated_at = NOW() WHERE id = ?", [name, values.email, values.role, id]);
      const before = { name: old.name, email: old.email, role: old.role, status: old.status };
      const after = { name, email: values.email, role: values.role, status: old.status };
      if (before.name !== after.name || before.email !== after.email || before.role !== after.role) {
        await audit(connection, session.userId, "updated", old, `Staff account updated: ${name}.`, before, after);
      }
    }
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    if (typeof error === "object" && error !== null && "code" in error && error.code === "ER_DUP_ENTRY") {
      return { errors: { email: "The email has already been taken." }, message: "Please review and correct the form errors." };
    }
    throw error;
  } finally {
    connection.release();
  }
  await setUsersNotice({
    tone: "success",
    message: id === null ? "Staff account created successfully." : "Staff account updated successfully.",
  });
  revalidatePath("/users");
  redirect("/users");
}

export async function createStaff(_previous: StaffState, form: FormData): Promise<StaffState> {
  return saveStaff(null, form);
}

export async function updateStaff(id: number, _previous: StaffState, form: FormData): Promise<StaffState> {
  return saveStaff(id, form);
}

export async function changeStaffStatus(form: FormData): Promise<void> {
  const session = await admin();
  if (form.get("confirmed") !== "yes") throw new Error("The status change must be confirmed.");
  const raw = form.get("id");
  if (typeof raw !== "string" || !/^\d+$/.test(raw) || !validId(Number(raw))) throw new Error("Invalid staff account.");
  let nowActive = false;
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [rows] = await connection.execute<Staff[]>("SELECT id, name, email, role, status FROM users WHERE id = ? AND role IN ('Health Worker', 'Official') FOR UPDATE", [Number(raw)]);
    const staff = rows[0];
    if (!staff) throw new Error("The staff account no longer exists.");
    const status = staff.status === "active" ? "inactive" : "active";
    nowActive = status === "active";
    await connection.execute("UPDATE users SET status = ?, updated_at = NOW() WHERE id = ?", [status, staff.id]);
    await audit(connection, session.userId, "updated", staff, `Staff account ${status}: ${staff.name}.`, { status: staff.status }, { status });
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
  await setUsersNotice({
    tone: "success",
    message: nowActive ? "Staff account activated successfully." : "Staff account deactivated successfully.",
  });
  revalidatePath("/users");
  redirect("/users");
}

export async function deleteStaff(form: FormData): Promise<void> {
  const session = await admin();
  if (form.get("confirmed") !== "yes") throw new Error("Staff account deletion must be confirmed.");
  const raw = form.get("id");
  if (typeof raw !== "string" || !/^\d+$/.test(raw) || !validId(Number(raw))) throw new Error("Invalid staff account.");
  let deletedName = "";
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [rows] = await connection.execute<Staff[]>("SELECT id, name, email, role, status FROM users WHERE id = ? AND role IN ('Health Worker', 'Official') FOR UPDATE", [Number(raw)]);
    const staff = rows[0];
    if (!staff) throw new Error("The staff account no longer exists.");
    deletedName = staff.name;
    await audit(connection, session.userId, "deleted", staff, `Staff account deleted: ${staff.name} (${staff.role}, ${staff.email}).`,
      { name: staff.name, email: staff.email, role: staff.role, status: staff.status }, null);
    await connection.execute("DELETE FROM users WHERE id = ?", [staff.id]);
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
  await setUsersNotice({
    tone: "delete",
    message: `Staff account for ${deletedName} was permanently deleted.`,
  });
  revalidatePath("/users");
  redirect("/users");
}

export async function dismissUsersNotice(): Promise<void> {
  await clearUsersNotice();
}