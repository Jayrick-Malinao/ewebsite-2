import "server-only";
import type { RowDataPacket } from "mysql2";
import { pool } from "@/lib/db";
import { residentName } from "@/features/health-visits/queries";
import { eligibilityRange } from "./validation";

type Resident = RowDataPacket & { id: number; first_name: string; middle_name: string | null; last_name: string; suffix: string | null };
export type Immunization = Resident & {
  immunization_id: number; resident_id: number; birth_date: string; gender: string; contact_number: string | null;
  vaccine_name: string; vaccine_type: string | null; dose_number: string | null; date_administered: string; next_dose_date: string | null;
  batch_number: string | null; administered_by: string | null; site_of_administration: string | null; remarks: string | null;
};

export async function getEligibleImmunizationResidents(today: string) {
  const { earliest, latest } = eligibilityRange(today);
  const [rows] = await pool.query<Resident[]>(
    "SELECT id, first_name, middle_name, last_name, suffix FROM residents WHERE birth_date >= ? AND birth_date <= ? ORDER BY last_name, first_name", [earliest, latest],
  );
  return rows.map((row) => ({ id: Number(row.id), name: residentName(row) }));
}

export async function getImmunization(id: number): Promise<Immunization | null> {
  const [rows] = await pool.query<Immunization[]>(
    `SELECT i.id AS immunization_id, i.resident_id, i.vaccine_name, i.vaccine_type, i.dose_number,
            DATE_FORMAT(i.date_administered, '%Y-%m-%d') AS date_administered, DATE_FORMAT(i.next_dose_date, '%Y-%m-%d') AS next_dose_date,
            i.batch_number, i.administered_by, i.site_of_administration, i.remarks,
            r.id, r.first_name, r.middle_name, r.last_name, r.suffix, DATE_FORMAT(r.birth_date, '%Y-%m-%d') AS birth_date, r.gender, r.contact_number
       FROM immunizations i JOIN residents r ON r.id = i.resident_id WHERE i.id = ?`, [id],
  );
  return rows[0] ?? null;
}
