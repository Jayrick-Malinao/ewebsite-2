"use server";

import type { RowDataPacket } from "mysql2";
import { USER_MORPH_TYPE } from "@/features/notifications/queries";
import { pool } from "@/lib/db";
import { getSession } from "@/lib/session";

export async function suggestNotificationTexts(query: string): Promise<string[]> {
  const session = await getSession();
  if (!session) return [];
  const term = query.trim().slice(0, 100);
  if (!term) return [];
  const escaped = term.replace(/[\\%_]/g, "\\$&");
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT DISTINCT msg FROM (
       SELECT LEFT(JSON_UNQUOTE(JSON_EXTRACT(data, '$.message')), 120) AS msg
         FROM notifications WHERE notifiable_type = ? AND notifiable_id = ?
     ) t WHERE LOWER(msg) LIKE LOWER(?) ORDER BY msg LIMIT 8`,
    [USER_MORPH_TYPE, session.userId, `%${escaped}%`],
  );
  return rows.map((row) => (row.msg ? String(row.msg) : "")).filter(Boolean);
}
