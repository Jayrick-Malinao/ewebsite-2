"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "@/lib/db";
import { getSession } from "@/lib/session";
import { manilaToday } from "@/lib/dates";
import { eligibilityRange, readImmunizationValues, validateImmunization, type ImmunizationState } from "./validation";

async function authorize() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (!["System Administrator", "Official", "Health Worker"].includes(session.role)) throw new Error("You are not authorized to manage immunizations.");
}

async function saveImmunization(id: number | null, form: FormData): Promise<ImmunizationState> {
  await authorize();
  if (id !== null && (!Number.isSafeInteger(id) || id < 1)) throw new Error("Invalid immunization record.");
  const values = readImmunizationValues(form);
  const today = manilaToday();
  const errors = validateImmunization(values, id === null ? "create" : "edit", today);
  if (Object.keys(errors).length) return { errors, message: "Please correct the highlighted fields." };
  const resident = Number(values.resident_id);
  if (id === null) {
    const { earliest, latest } = eligibilityRange(today);
    const [rows] = await pool.execute<RowDataPacket[]>("SELECT id FROM residents WHERE id = ? AND birth_date >= ? AND birth_date <= ?", [resident, earliest, latest]);
    if (!rows.length) return { errors: { resident_id: "Select an eligible resident aged six weeks to one year." }, message: "Please correct the highlighted fields." };
  } else {
    const [rows] = await pool.execute<RowDataPacket[]>("SELECT resident_id FROM immunizations WHERE id = ?", [id]);
    if (!rows[0]) throw new Error("The immunization record no longer exists.");
    if (Number(rows[0].resident_id) !== resident) return { errors: { resident_id: "The resident cannot be changed." }, message: "Please correct the highlighted fields." };
  }
  const optional = (value: string) => value || null;
  const data = [resident, values.vaccine_name, optional(values.vaccine_type), optional(values.dose_number),
    id === null ? today : values.date_administered, optional(values.next_dose_date), optional(values.batch_number),
    optional(values.administered_by), optional(values.site_of_administration), optional(values.remarks)];
  if (id === null) {
    await pool.execute<ResultSetHeader>(
      `INSERT INTO immunizations (resident_id, vaccine_name, vaccine_type, dose_number, date_administered, next_dose_date, batch_number, administered_by, site_of_administration, remarks, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`, data,
    );
  } else {
    const [result] = await pool.execute<ResultSetHeader>(
      `UPDATE immunizations SET resident_id = ?, vaccine_name = ?, vaccine_type = ?, dose_number = ?, date_administered = ?, next_dose_date = ?, batch_number = ?, administered_by = ?, site_of_administration = ?, remarks = ?, updated_at = NOW() WHERE id = ?`, [...data, id],
    );
    if (!result.affectedRows) throw new Error("The immunization record no longer exists.");
  }
  revalidatePath("/immunizations");
  redirect("/immunizations");
}

export async function createImmunization(_previous: ImmunizationState, form: FormData): Promise<ImmunizationState> {
  return saveImmunization(null, form);
}
export async function updateImmunization(id: number, _previous: ImmunizationState, form: FormData): Promise<ImmunizationState> {
  return saveImmunization(id, form);
}
export async function deleteImmunization(form: FormData): Promise<void> {
  await authorize();
  if (form.get("confirmed") !== "yes") throw new Error("Immunization deletion must be confirmed.");
  const raw = form.get("id");
  if (typeof raw !== "string" || !/^\d+$/.test(raw) || !Number.isSafeInteger(Number(raw)) || Number(raw) < 1) throw new Error("Invalid immunization record.");
  const [result] = await pool.execute<ResultSetHeader>("DELETE FROM immunizations WHERE id = ?", [Number(raw)]);
  if (!result.affectedRows) throw new Error("The immunization record no longer exists.");
  revalidatePath("/immunizations");
  redirect("/immunizations");
}
