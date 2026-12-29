"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "@/lib/db";
import { getSession } from "@/lib/session";
import { manilaToday } from "@/lib/dates";
import { emptySeniorValues, SENIOR_FIELDS, seniorLatestBirth, validateSenior, type SeniorState } from "./validation";

async function authorize() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (!["System Administrator", "Official", "Health Worker"].includes(session.role)) throw new Error("You are not authorized to manage senior records.");
}
export async function createSenior(_previous: SeniorState, form: FormData): Promise<SeniorState> {
  await authorize();
  const values = emptySeniorValues();
  for (const field of SENIOR_FIELDS) {
    const value = form.get(field);
    values[field] = typeof value === "string" ? value.trim() : "";
  }
  const errors = validateSenior(values);
  if (Object.keys(errors).length) return { errors, message: "Please correct the highlighted fields." };
  const today = manilaToday();
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [residents] = await connection.execute<RowDataPacket[]>(
      "SELECT id FROM residents WHERE id = ? AND birth_date <= ? FOR UPDATE", [Number(values.resident_id), seniorLatestBirth(today)],
    );
    if (!residents.length) { await connection.rollback(); return { errors: { resident_id: "Select a resident aged 60 or older." }, message: "Please correct the highlighted fields." }; }
    const [existing] = await connection.execute<RowDataPacket[]>("SELECT id FROM senior_citizens WHERE resident_id = ? LIMIT 1", [Number(values.resident_id)]);
    if (existing.length) { await connection.rollback(); return { errors: { resident_id: "This resident already has a senior citizen record." }, message: "Please correct the highlighted fields." }; }
    if (values.osca_id_number) {
      const [ids] = await connection.execute<RowDataPacket[]>("SELECT id FROM senior_citizens WHERE osca_id_number = ? LIMIT 1", [values.osca_id_number]);
      if (ids.length) { await connection.rollback(); return { errors: { osca_id_number: "This senior ID is already in use." }, message: "Please correct the highlighted fields." }; }
    }
    const optional = (value: string) => value || null;
    await connection.execute(
      `INSERT INTO senior_citizens (resident_id, senior_status, classification, osca_id_number, osca_registration_date, blood_type, medical_conditions, maintenance_medications, disabilities, receives_social_pension, receives_health_assistance, receives_other_benefits, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 0, NOW(), NOW())`,
      [Number(values.resident_id), values.senior_status, optional(values.classification), optional(values.osca_id_number), today, optional(values.blood_type), optional(values.medical_conditions), optional(values.maintenance_medications), optional(values.disabilities)],
    );
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    if (error instanceof Error && "code" in error && error.code === "ER_DUP_ENTRY" && values.osca_id_number) return { errors: { osca_id_number: "This senior ID is already in use." }, message: "Please correct the highlighted fields." };
    throw error;
  }
  finally { connection.release(); }
  revalidatePath("/senior-citizens");
  redirect("/senior-citizens");
}
export async function deleteSenior(form: FormData): Promise<void> {
  await authorize();
  if (form.get("confirmed") !== "yes") throw new Error("Senior record deletion must be confirmed.");
  const raw = form.get("id");
  if (typeof raw !== "string" || !/^\d+$/.test(raw) || !Number.isSafeInteger(Number(raw)) || Number(raw) < 1) throw new Error("Invalid senior record.");
  const [result] = await pool.execute<ResultSetHeader>("DELETE FROM senior_citizens WHERE id = ?", [Number(raw)]);
  if (!result.affectedRows) throw new Error("The senior record no longer exists.");
  revalidatePath("/senior-citizens");
  redirect("/senior-citizens");
}
