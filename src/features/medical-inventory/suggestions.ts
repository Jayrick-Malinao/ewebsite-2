"use server";

import type { RowDataPacket } from "mysql2";
import { pool } from "@/lib/db";

export async function suggestMedicineNames(query: string): Promise<string[]> {
  const term = query.trim().slice(0, 100);
  if (term.length < 1) return [];
  const escaped = term.replace(/[\\%_]/g, "\\$&");
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT DISTINCT medicine_name AS name FROM medical_inventories WHERE medicine_name LIKE ? ORDER BY medicine_name LIMIT 8",
    [`%${escaped}%`],
  );
  return rows.map((row) => String(row.name));
}
