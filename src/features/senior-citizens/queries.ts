import "server-only";
import type { RowDataPacket } from "mysql2";
import { pool } from "@/lib/db";
import { residentName } from "@/features/health-visits/queries";
import { seniorLatestBirth } from "./validation";

type Resident = RowDataPacket & { id: number; first_name: string; middle_name: string | null; last_name: string; suffix: string | null };
export async function getEligibleSeniors(today: string) {
  const [rows] = await pool.query<Resident[]>(
    `SELECT r.id, r.first_name, r.middle_name, r.last_name, r.suffix FROM residents r
      WHERE r.birth_date <= ? AND NOT EXISTS (SELECT 1 FROM senior_citizens s WHERE s.resident_id = r.id)
      ORDER BY r.last_name, r.first_name`, [seniorLatestBirth(today)],
  );
  return rows.map((row) => ({ id: Number(row.id), name: residentName(row) }));
}
