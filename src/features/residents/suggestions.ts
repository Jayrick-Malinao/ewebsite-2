"use server";

import "server-only";
import type { RowDataPacket } from "mysql2";
import { pool } from "@/lib/db";
import { getSession } from "@/lib/session";

type NameRow = RowDataPacket & { name: string };

export async function suggestResidentNames(query: string): Promise<string[]> {
  const session = await getSession();
  if (!session || !["System Administrator", "Official", "Health Worker"].includes(session.role)) return [];

  const term = query.trim().slice(0, 255);
  if (!term) return [];

  const escaped = term.replace(/[\\%_]/g, (char) => `\\${char}`);
  // Pick distinct names first, then filter and sort them (MySQL rejects DISTINCT with an ORDER BY expression that is not selected)
  const [rows] = await pool.query<NameRow[]>(
    `SELECT name FROM (
       SELECT DISTINCT TRIM(CONCAT_WS(' ', first_name, middle_name, last_name)) AS name
         FROM residents
     ) AS names
     WHERE name LIKE ?
     ORDER BY (name LIKE ?) DESC, name
     LIMIT 8`,
    [`%${escaped}%`, `${escaped}%`],
  );
  return rows.map((row) => row.name);
}
