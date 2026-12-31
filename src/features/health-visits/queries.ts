import "server-only";
import type { RowDataPacket } from "mysql2";
import { pool } from "@/lib/db";

type Resident = RowDataPacket & { id: number; first_name: string; middle_name: string | null; last_name: string; suffix: string | null };
export type Visit = Resident & {
  visit_id: number; resident_id: number; birth_date: string; gender: string; visit_date: string;
  visit_type: string | null; chief_complaint: string | null; assessment: string | null;
  treatment: string | null; remarks: string | null; attended_by: string | null; created_at: string | null;
};

export function residentName(resident: Pick<Resident, "first_name" | "middle_name" | "last_name" | "suffix">): string {
  return [resident.first_name, resident.middle_name, `${resident.last_name}${resident.suffix ? `, ${resident.suffix}` : ""}`].filter(Boolean).join(" ");
}

export async function getVisitResidents() {
  const [rows] = await pool.query<Resident[]>("SELECT id, first_name, middle_name, last_name, suffix FROM residents ORDER BY last_name, first_name");
  return rows.map((row) => ({ id: Number(row.id), name: residentName(row) }));
}

export async function getHealthVisit(id: number): Promise<Visit | null> {
  const [rows] = await pool.query<Visit[]>(
    `SELECT h.id AS visit_id, h.resident_id, DATE_FORMAT(h.visit_date, '%Y-%m-%d %H:%i:%s') AS visit_date,
            h.visit_type, h.chief_complaint, h.assessment, h.treatment, h.remarks, h.attended_by,
            DATE_FORMAT(h.created_at, '%Y-%m-%d %H:%i:%s') AS created_at,
            r.id, r.first_name, r.middle_name, r.last_name, r.suffix,
            DATE_FORMAT(r.birth_date, '%Y-%m-%d') AS birth_date, r.gender
       FROM health_visits h JOIN residents r ON r.id = h.resident_id WHERE h.id = ?`,
    [id],
  );
  return rows[0] ?? null;
}
