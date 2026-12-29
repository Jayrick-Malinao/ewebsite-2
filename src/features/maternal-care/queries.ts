import "server-only";
import type { RowDataPacket } from "mysql2";
import { pool } from "@/lib/db";
import { residentName } from "@/features/health-visits/queries";

type Resident = RowDataPacket & { id: number; first_name: string; middle_name: string | null; last_name: string; suffix: string | null };
export type MaternalRecord = Resident & {
  record_id: number; resident_id: number; pregnancy_number: number | null; pregnancy_status: string;
  last_menstrual_period: string | null; expected_delivery_date: string | null; actual_delivery_date: string | null;
  last_prenatal_visit: string | null; prenatal_visit_count: number; delivery_type: string | null; place_of_delivery: string | null;
  birth_outcome: string | null; pregnancy_risk_factors: string | null; medical_conditions: string | null; medications: string | null; remarks: string | null;
};
export async function getMaternalResidents() {
  const [rows] = await pool.query<Resident[]>("SELECT id, first_name, middle_name, last_name, suffix FROM residents WHERE gender = 'Female' ORDER BY last_name, first_name");
  return rows.map((row) => ({ id: Number(row.id), name: residentName(row) }));
}
export async function getMaternalRecord(id: number): Promise<MaternalRecord | null> {
  const [rows] = await pool.query<MaternalRecord[]>(
    `SELECT m.id AS record_id, m.resident_id, m.pregnancy_number, m.pregnancy_status,
            DATE_FORMAT(m.last_menstrual_period, '%Y-%m-%d') AS last_menstrual_period,
            DATE_FORMAT(m.expected_delivery_date, '%Y-%m-%d') AS expected_delivery_date,
            DATE_FORMAT(m.actual_delivery_date, '%Y-%m-%d') AS actual_delivery_date,
            DATE_FORMAT(m.last_prenatal_visit, '%Y-%m-%d') AS last_prenatal_visit,
            m.prenatal_visit_count, m.delivery_type, m.place_of_delivery, m.birth_outcome,
            m.pregnancy_risk_factors, m.medical_conditions, m.medications, m.remarks,
            r.id, r.first_name, r.middle_name, r.last_name, r.suffix
       FROM maternal_cares m JOIN residents r ON r.id = m.resident_id WHERE m.id = ?`, [id],
  );
  return rows[0] ?? null;
}
