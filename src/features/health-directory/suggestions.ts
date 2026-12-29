"use server";

import "server-only";
import type { RowDataPacket } from "mysql2";
import { pool } from "@/lib/db";
import { getSession } from "@/lib/session";

type NameRow = RowDataPacket & { name: string };

async function suggestFrom(table: "health_records" | "health_visits", query: string): Promise<string[]> {
  const session = await getSession();
  if (!session || !["System Administrator", "Official", "Health Worker"].includes(session.role)) return [];

  const term = query.trim().slice(0, 255);
  if (!term) return [];

  const escaped = term.replace(/[\\%_]/g, (char) => `\\${char}`);
  const [rows] = await pool.query<NameRow[]>(
    `SELECT name FROM (
       SELECT DISTINCT TRIM(CONCAT_WS(' ', r.first_name, r.middle_name, r.last_name)) AS name
         FROM ${table} h
         INNER JOIN residents r ON r.id = h.resident_id
     ) AS names
     WHERE name LIKE ? OR CONCAT(' ', name) LIKE ?
     ORDER BY (name LIKE ?) DESC, name
     LIMIT 8`,
    [`${escaped}%`, `% ${escaped}%`, `${escaped}%`],
  );
  return rows.map((row) => row.name);
}

export async function suggestHealthRecordNames(query: string): Promise<string[]> {
  return suggestFrom("health_records", query);
}

export async function suggestHealthVisitNames(query: string): Promise<string[]> {
  return suggestFrom("health_visits", query);
}
