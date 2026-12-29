"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "@/lib/db";
import { getSession } from "@/lib/session";
import { normalizedRecordValues, readRecordValues, validateRecord, type RecordState } from "./validation";

async function authorize() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (!["System Administrator", "Official", "Health Worker"].includes(session.role)) throw new Error("You are not authorized to manage health records.");
}

async function saveRecord(id: number | null, form: FormData): Promise<RecordState> {
  await authorize();
  if (id !== null && (!Number.isSafeInteger(id) || id < 1)) throw new Error("Invalid health record.");
  const input = readRecordValues(form);
  const values = normalizedRecordValues(input);
  const errors = validateRecord(input, id === null ? "create" : "edit");
  if (Object.keys(errors).length) return { errors, message: "Please correct the highlighted fields." };
  const residentId = Number(values.resident_id);
  if (id === null) {
    const [residents] = await pool.execute<RowDataPacket[]>("SELECT id FROM residents WHERE id = ?", [residentId]);
    if (!residents.length) return { errors: { resident_id: "The selected resident does not exist." }, message: "Please correct the highlighted fields." };
  } else {
    const [records] = await pool.execute<RowDataPacket[]>("SELECT resident_id FROM health_records WHERE id = ?", [id]);
    if (!records[0]) throw new Error("The health record no longer exists.");
    if (Number(records[0].resident_id) !== residentId) return { errors: { resident_id: "The resident cannot be changed." }, message: "Please correct the highlighted fields." };
  }
  const [duplicates] = await pool.execute<RowDataPacket[]>(
    "SELECT id FROM health_records WHERE resident_id = ? AND id <> ? LIMIT 1", [residentId, id ?? 0],
  );
  if (duplicates.length) return { errors: { resident_id: "This resident already has a health record." }, message: "Please correct the highlighted fields." };
  const optional = (value: string) => value || null;
  const name = [values.emergency_contact_first_name, values.emergency_contact_middle_name, values.emergency_contact_last_name].filter(Boolean).join(" ");
  const data = [residentId, optional(values.blood_type), optional(values.allergies), optional(values.chronic_conditions), optional(values.medical_history),
    optional(values.current_medications), optional(values.disabilities), optional(values.family_medical_history), optional(name),
    optional(values.emergency_contact_number), optional(values.emergency_contact_relationship), optional(values.notes)];
  const timestamp = new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString().slice(0, 19).replace("T", " ");
  if (id === null) {
    await pool.execute<ResultSetHeader>(
      `INSERT INTO health_records (resident_id, blood_type, allergies, chronic_conditions, medical_history, current_medications, disabilities, family_medical_history, emergency_contact_name, emergency_contact_number, emergency_contact_relationship, notes, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [...data, timestamp, timestamp],
    );
  } else {
    const [result] = await pool.execute<ResultSetHeader>(
      `UPDATE health_records SET resident_id = ?, blood_type = ?, allergies = ?, chronic_conditions = ?, medical_history = ?, current_medications = ?, disabilities = ?, family_medical_history = ?, emergency_contact_name = ?, emergency_contact_number = ?, emergency_contact_relationship = ?, notes = ?, updated_at = ? WHERE id = ?`,
      [...data, timestamp, id],
    );
    if (!result.affectedRows) throw new Error("The health record no longer exists.");
  }
  revalidatePath("/health-records");
  redirect("/health-records");
}

export async function createHealthRecord(_previous: RecordState, form: FormData): Promise<RecordState> {
  return saveRecord(null, form);
}

export async function updateHealthRecord(id: number, _previous: RecordState, form: FormData): Promise<RecordState> {
  return saveRecord(id, form);
}

export async function deleteHealthRecord(form: FormData): Promise<void> {
  await authorize();
  if (form.get("confirmed") !== "yes") throw new Error("Health record deletion must be confirmed.");
  const raw = form.get("id");
  if (typeof raw !== "string" || !/^\d+$/.test(raw) || !Number.isSafeInteger(Number(raw)) || Number(raw) < 1) throw new Error("Invalid health record.");
  const [result] = await pool.execute<ResultSetHeader>("DELETE FROM health_records WHERE id = ?", [Number(raw)]);
  if (!result.affectedRows) throw new Error("The health record no longer exists.");
  revalidatePath("/health-records");
  redirect("/health-records");
}
