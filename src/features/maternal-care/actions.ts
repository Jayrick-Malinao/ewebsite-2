"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "@/lib/db";
import { getSession } from "@/lib/session";
import { manilaToday } from "@/lib/dates";
import { readMaternalValues, validateMaternal, type MaternalState } from "./validation";

async function authorize() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (!["System Administrator", "Official", "Health Worker"].includes(session.role)) throw new Error("You are not authorized to manage maternal care records.");
}
async function saveMaternal(id: number | null, form: FormData): Promise<MaternalState> {
  await authorize();
  if (id !== null && (!Number.isSafeInteger(id) || id < 1)) throw new Error("Invalid maternal care record.");
  const values = readMaternalValues(form);
  const errors = validateMaternal(values, manilaToday());
  if (Object.keys(errors).length) return { errors, message: "Please correct the highlighted fields." };
  const resident = Number(values.resident_id);
  const optional = (value: string) => value || null;
  const data = [resident, values.pregnancy_status, optional(values.last_menstrual_period), optional(values.expected_delivery_date),
    optional(values.actual_delivery_date), optional(values.last_prenatal_visit), Number(values.prenatal_visit_count),
    optional(values.delivery_type), optional(values.place_of_delivery), optional(values.birth_outcome),
    optional(values.pregnancy_risk_factors), optional(values.medical_conditions), optional(values.medications), optional(values.remarks)];
  let recordId = id;
  if (id === null) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      const [residents] = await connection.execute<RowDataPacket[]>("SELECT id FROM residents WHERE id = ? FOR UPDATE", [resident]);
      if (!residents.length) {
        await connection.rollback();
        return { errors: { resident_id: "Select a valid resident." }, message: "Please correct the highlighted fields." };
      }
      const [numbers] = await connection.execute<RowDataPacket[]>("SELECT MAX(pregnancy_number) AS last_number FROM maternal_cares WHERE resident_id = ?", [resident]);
      const number = Number(numbers[0]?.last_number ?? 0) + 1;
      if (number > 4294967295) throw new Error("The next pregnancy number exceeds the database limit.");
      const [result] = await connection.execute<ResultSetHeader>(
        `INSERT INTO maternal_cares (resident_id, pregnancy_status, last_menstrual_period, expected_delivery_date, actual_delivery_date, last_prenatal_visit, prenatal_visit_count, delivery_type, place_of_delivery, birth_outcome, pregnancy_risk_factors, medical_conditions, medications, remarks, pregnancy_number, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`, [...data, number],
      );
      recordId = result.insertId;
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } else {
    const [result] = await pool.execute<ResultSetHeader>(
      `UPDATE maternal_cares SET resident_id = ?, pregnancy_status = ?, last_menstrual_period = ?, expected_delivery_date = ?, actual_delivery_date = ?, last_prenatal_visit = ?, prenatal_visit_count = ?, delivery_type = ?, place_of_delivery = ?, birth_outcome = ?, pregnancy_risk_factors = ?, medical_conditions = ?, medications = ?, remarks = ?, updated_at = NOW() WHERE id = ? AND resident_id = ?`, [...data, id, resident],
    );
    if (!result.affectedRows) throw new Error("The record no longer exists or the resident has changed.");
  }
  revalidatePath("/maternal-care");
  redirect(`/maternal-care/${recordId}`);
}
export async function createMaternalRecord(_previous: MaternalState, form: FormData): Promise<MaternalState> { return saveMaternal(null, form); }
export async function updateMaternalRecord(id: number, _previous: MaternalState, form: FormData): Promise<MaternalState> { return saveMaternal(id, form); }
export async function deleteMaternalRecord(form: FormData): Promise<void> {
  await authorize();
  if (form.get("confirmed") !== "yes") throw new Error("Maternal care deletion must be confirmed.");
  const raw = form.get("id");
  if (typeof raw !== "string" || !/^\d+$/.test(raw) || !Number.isSafeInteger(Number(raw)) || Number(raw) < 1) throw new Error("Invalid maternal care record.");
  const [result] = await pool.execute<ResultSetHeader>("DELETE FROM maternal_cares WHERE id = ?", [Number(raw)]);
  if (!result.affectedRows) throw new Error("The maternal care record no longer exists.");
  revalidatePath("/maternal-care");
  redirect("/maternal-care");
}
