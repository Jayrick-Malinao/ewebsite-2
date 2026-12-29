import "server-only";
import type { RowDataPacket } from "mysql2";
import { pool } from "@/lib/db";
import { residentName } from "@/features/health-visits/queries";
import { childEarliestBirth } from "./validation";

type Resident = RowDataPacket & { id: number; first_name: string; middle_name: string | null; last_name: string; suffix: string | null };
export type ChildRecord = Resident & {
  record_id: number; resident_id: number; assessment_date: string; weight_kg: string | null; height_cm: string | null;
  nutritional_status: string | null; breastfeeding_status: string | null; vitamin_a_status: string | null; vitamin_a_date: string | null;
  deworming_status: string | null; deworming_date: string | null; developmental_milestones: string | null; health_assessment: string | null; remarks: string | null;
};
export async function getEligibleChildren(today: string) {
  const [rows] = await pool.query<Resident[]>(
    "SELECT id, first_name, middle_name, last_name, suffix FROM residents WHERE birth_date >= ? AND birth_date <= ? ORDER BY last_name, first_name",
    [childEarliestBirth(today), today],
  );
  return rows.map((row) => ({ id: Number(row.id), name: residentName(row) }));
}
export async function getChildRecord(id: number): Promise<ChildRecord | null> {
  const [rows] = await pool.query<ChildRecord[]>(
    `SELECT c.id AS record_id, c.resident_id, DATE_FORMAT(c.assessment_date, '%Y-%m-%d') AS assessment_date,
            c.weight_kg, c.height_cm, c.nutritional_status, c.breastfeeding_status, c.vitamin_a_status,
            DATE_FORMAT(c.vitamin_a_date, '%Y-%m-%d') AS vitamin_a_date, c.deworming_status,
            DATE_FORMAT(c.deworming_date, '%Y-%m-%d') AS deworming_date, c.developmental_milestones, c.health_assessment, c.remarks,
            r.id, r.first_name, r.middle_name, r.last_name, r.suffix
       FROM child_healths c JOIN residents r ON r.id = c.resident_id WHERE c.id = ?`, [id],
  );
  return rows[0] ?? null;
}
