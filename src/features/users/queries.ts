import { getRecordsPerPage } from "@/features/settings/records-per-page";
import "server-only";

import type { RowDataPacket } from "mysql2";
import { pool } from "@/lib/db";

export type StaffRow = RowDataPacket & {
  id: number;
  name: string;
  email: string;
  role: string;
  status: string;
};
type CountRow = RowDataPacket & { total: number };
type SummaryRow = RowDataPacket & { total: number; health_workers: number; officials: number };

export async function getStaff(id: number): Promise<StaffRow | null> {
  const [rows] = await pool.query<StaffRow[]>("SELECT id, name, email, role, status FROM users WHERE id = ? AND role IN ('Health Worker', 'Official')", [id]);
  return rows[0] ?? null;
}

export async function getStaffDirectory(search: string, role: string, status: string, page: number) {
  const conditions = ["role IN ('Health Worker', 'Official')"];
  const values: string[] = [];
  if (search) {
    conditions.push("(name LIKE ? OR email LIKE ?)");
    values.push(`%${search}%`, `%${search}%`);
  }
  if (role) {
    conditions.push("role = ?");
    values.push(role);
  }
  if (status) {
    conditions.push("status = ?");
    values.push(status);
  }
  const where = conditions.join(" AND ");
  const pageSize = await getRecordsPerPage();
  const [[summary], [counts], [users]] = await Promise.all([
    pool.query<SummaryRow[]>(`SELECT COUNT(*) AS total,
      COALESCE(SUM(role = 'Health Worker'), 0) AS health_workers,
      COALESCE(SUM(role = 'Official'), 0) AS officials
      FROM users WHERE role IN ('Health Worker', 'Official')`),
    pool.query<CountRow[]>(`SELECT COUNT(*) AS total FROM users WHERE ${where}`, values),
    pool.query<StaffRow[]>(`SELECT id, name, email, role, status FROM users
      WHERE ${where} ORDER BY name LIMIT ? OFFSET ?`, [...values, pageSize, (page - 1) * pageSize]),
  ]);
  if (!summary[0] || !counts[0]) throw new Error("Staff count query returned no result.");
  return { users, total: Number(counts[0].total), summary: summary[0] };
}
