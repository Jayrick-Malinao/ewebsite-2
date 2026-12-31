"use server";

import "server-only";
import type { RowDataPacket } from "mysql2";
import { pool } from "@/lib/db";
import { getSession } from "@/lib/session";

type NameRow = RowDataPacket & { name: string };

export async function suggestMaternalCareNames(query: string): Promise<string[]> {
  const session = await getSession();
  if (!session || !["System Administrator", "Official", "Health Worker"].includes(session.role)) return [];

  const term = query.trim().slice(0, 255);
  if (!term) return [];

  const escaped = term.replace(/[\\%_]/g, (char) => `\\${char}`);
  const [rows] = await pool.query<NameRow[]>(
    `SELECT name FROM (
       SELECT DISTINCT TRIM(CONCAT_WS(' ', r.first_name, r.middle_name, r.last_name)) AS name
         FROM maternal_cares m
         INNER JOIN residents r ON r.id = m.resident_id
     ) AS names
     WHERE name LIKE ? OR CONCAT(' ', name) LIKE ?
     ORDER BY (name LIKE ?) DESC, name
     LIMIT 8`,
    [`${escaped}%`, `% ${escaped}%`, `${escaped}%`],
  );
  return rows.map((row) => row.name);
}
