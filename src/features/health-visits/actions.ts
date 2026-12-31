"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "@/lib/db";
import { getSession } from "@/lib/session";
import { readVisitValues, validateVisit, type VisitState } from "./validation";

async function authorize() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (!["System Administrator", "Official", "Health Worker"].includes(session.role)) throw new Error("You are not authorized to manage health visits.");
}

function manilaTimestamp(date: Date): string {
  return new Date(date.getTime() + 8 * 60 * 60 * 1000).toISOString().slice(0, 19).replace("T", " ");
}

async function saveVisit(id: number | null, form: FormData): Promise<VisitState> {
  await authorize();
  if (id !== null && (!Number.isSafeInteger(id) || id < 1)) throw new Error("Invalid health visit.");
  const values = readVisitValues(form);
  const now = new Date();
  const errors = validateVisit(values, id === null ? "create" : "edit", now);
  if (Object.keys(errors).length) return { errors, message: "Please correct the highlighted fields." };
  const [residents] = await pool.execute<RowDataPacket[]>("SELECT id FROM residents WHERE id = ?", [Number(values.resident_id)]);
  if (!residents.length) return { errors: { resident_id: "The selected resident does not exist." }, message: "Please correct the highlighted fields." };
  const optional = (value: string) => value || null;
  const fields = [Number(values.resident_id), id === null ? manilaTimestamp(now) : values.visit_date.replace("T", " ") + ":00",
    optional(values.visit_type), optional(values.chief_complaint), optional(values.assessment),
    optional(values.treatment), optional(values.remarks), optional(values.attended_by)];
  if (id === null) {
    await pool.execute<ResultSetHeader>(
      `INSERT INTO health_visits (resident_id, visit_date, visit_type, chief_complaint, assessment, treatment, remarks, attended_by, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [...fields, manilaTimestamp(now), manilaTimestamp(now)],
    );
  } else {
    const [result] = await pool.execute<ResultSetHeader>(
      `UPDATE health_visits SET resident_id = ?, visit_date = ?, visit_type = ?, chief_complaint = ?, assessment = ?, treatment = ?, remarks = ?, attended_by = ?, updated_at = ? WHERE id = ?`,
      [...fields, manilaTimestamp(now), id],
    );
    if (!result.affectedRows) throw new Error("The health visit no longer exists.");
  }
  revalidatePath("/health-visits");
  redirect("/health-visits");
}

export async function createHealthVisit(_previous: VisitState, form: FormData): Promise<VisitState> {
  return saveVisit(null, form);
}

export async function updateHealthVisit(id: number, _previous: VisitState, form: FormData): Promise<VisitState> {
  return saveVisit(id, form);
}

export async function deleteHealthVisit(form: FormData): Promise<void> {
  await authorize();
  if (form.get("confirmed") !== "yes") throw new Error("Health visit deletion must be confirmed.");
  const value = form.get("id");
  if (typeof value !== "string" || !/^\d+$/.test(value) || !Number.isSafeInteger(Number(value)) || Number(value) < 1) throw new Error("Invalid health visit.");
  const [result] = await pool.execute<ResultSetHeader>("DELETE FROM health_visits WHERE id = ?", [Number(value)]);
  if (!result.affectedRows) throw new Error("The health visit no longer exists.");
  revalidatePath("/health-visits");
  redirect("/health-visits");
}
