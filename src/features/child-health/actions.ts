"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "@/lib/db";
import { getSession } from "@/lib/session";
import { manilaToday } from "@/lib/dates";
import { childEarliestBirth, readChildValues, validateChild, type ChildState } from "./validation";

async function authorize() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (!["System Administrator", "Official", "Health Worker"].includes(session.role)) throw new Error("You are not authorized to manage child health records.");
}
async function saveChild(id: number | null, form: FormData): Promise<ChildState> {
  await authorize();
  if (id !== null && (!Number.isSafeInteger(id) || id < 1)) throw new Error("Invalid child health record.");
  const values = readChildValues(form);
  const today = manilaToday();
  const errors = validateChild(values, today);
  if (Object.keys(errors).length) return { errors, message: "Please correct the highlighted fields." };
  const resident = Number(values.resident_id);
  if (id === null) {
    const [rows] = await pool.execute<RowDataPacket[]>("SELECT id FROM residents WHERE id = ? AND birth_date >= ? AND birth_date <= ?", [resident, childEarliestBirth(today), today]);
    if (!rows.length) return { errors: { resident_id: "Select an eligible child aged six or younger." }, message: "Please correct the highlighted fields." };
  } else {
    const [rows] = await pool.execute<RowDataPacket[]>("SELECT resident_id FROM child_healths WHERE id = ?", [id]);
    if (!rows[0]) throw new Error("The child health record no longer exists.");
    if (Number(rows[0].resident_id) !== resident) return { errors: { resident_id: "The resident cannot be changed." }, message: "Please correct the highlighted fields." };
  }
  const optional = (value: string) => value || null;
  const data = [resident, values.assessment_date, optional(values.weight_kg), optional(values.height_cm), optional(values.nutritional_status),
    optional(values.breastfeeding_status), optional(values.vitamin_a_status), optional(values.vitamin_a_date), optional(values.deworming_status),
    optional(values.deworming_date), optional(values.developmental_milestones), optional(values.health_assessment), optional(values.remarks)];
  let destination = "/child-health";
  if (id === null) {
    const [result] = await pool.execute<ResultSetHeader>(
      `INSERT INTO child_healths (resident_id, assessment_date, weight_kg, height_cm, nutritional_status, breastfeeding_status, vitamin_a_status, vitamin_a_date, deworming_status, deworming_date, developmental_milestones, health_assessment, remarks, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`, data,
    );
    destination = `/child-health/${result.insertId}`;
  } else {
    const [result] = await pool.execute<ResultSetHeader>(
      `UPDATE child_healths SET resident_id = ?, assessment_date = ?, weight_kg = ?, height_cm = ?, nutritional_status = ?, breastfeeding_status = ?, vitamin_a_status = ?, vitamin_a_date = ?, deworming_status = ?, deworming_date = ?, developmental_milestones = ?, health_assessment = ?, remarks = ?, updated_at = NOW() WHERE id = ?`, [...data, id],
    );
    if (!result.affectedRows) throw new Error("The child health record no longer exists.");
  }
  revalidatePath("/child-health");
  redirect(destination);
}
export async function createChildRecord(_previous: ChildState, form: FormData): Promise<ChildState> { return saveChild(null, form); }
export async function updateChildRecord(id: number, _previous: ChildState, form: FormData): Promise<ChildState> { return saveChild(id, form); }
export async function deleteChildRecord(form: FormData): Promise<void> {
  await authorize();
  if (form.get("confirmed") !== "yes") throw new Error("Child health record deletion must be confirmed.");
  const raw = form.get("id");
  if (typeof raw !== "string" || !/^\d+$/.test(raw) || !Number.isSafeInteger(Number(raw)) || Number(raw) < 1) throw new Error("Invalid child health record.");
  const [result] = await pool.execute<ResultSetHeader>("DELETE FROM child_healths WHERE id = ?", [Number(raw)]);
  if (!result.affectedRows) throw new Error("The child health record no longer exists.");
  revalidatePath("/child-health");
  redirect("/child-health");
}
