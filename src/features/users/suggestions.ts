"use server";

import "server-only";
import type { RowDataPacket } from "mysql2";
import { pool } from "@/lib/db";
import { getSession } from "@/lib/session";

type NameRow = RowDataPacket & { name: string };

export async function suggestStaffNames(query: string): Promise<string[]> {
  const session = await getSession();
  if (!session || session.role !== "System Administrator") return [];

  const term = query.trim().slice(0, 255);
  if (!term) return [];

  const escaped = term.replace(/[\\%_]/g, (char) => `\\${char}`);
  const [rows] = await pool.query<NameRow[]>(
    `SELECT name FROM (
       SELECT DISTINCT name FROM users WHERE role IN ('Health Worker', 'Official')
     ) AS names
     WHERE name LIKE ? OR CONCAT(' ', name) LIKE ?
     ORDER BY (name LIKE ?) DESC, name
     LIMIT 8`,
    [`${escaped}%`, `% ${escaped}%`, `${escaped}%`],
  );
  return rows.map((row) => row.name);
}
