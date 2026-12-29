import "server-only";

import type { RowDataPacket } from "mysql2";
import { pool } from "@/lib/db";

export const USER_MORPH_TYPE = "App\\Models\\User";

type SummaryRow = RowDataPacket & { total: number; unread: number };
type CountRow = RowDataPacket & { total: number };
type NotificationRow = RowDataPacket & {
  id: string;
  data: string;
  read_at: Date | null;
  created_at: string | null;
};

export type NotificationData = Record<string, unknown>;

export async function getNotifications(userId: number, page: number, pageSize = 3, search = "") {
  const term = search.trim().slice(0, 100);
  const pattern = `%${term.replace(/[\\%_]/g, "\\$&")}%`;
  const searchSql = term
    ? " AND (LOWER(JSON_UNQUOTE(JSON_EXTRACT(data, '$.title'))) LIKE LOWER(?) OR LOWER(JSON_UNQUOTE(JSON_EXTRACT(data, '$.message'))) LIKE LOWER(?))"
    : "";
  const searchValues = term ? [pattern, pattern] : [];

  const [summaries] = await pool.query<SummaryRow[]>(
    `SELECT COUNT(*) AS total, COALESCE(SUM(read_at IS NULL), 0) AS unread
       FROM notifications WHERE notifiable_type = ? AND notifiable_id = ?`,
    [USER_MORPH_TYPE, userId],
  );
  const [matches] = await pool.query<CountRow[]>(
    `SELECT COUNT(*) AS total FROM notifications WHERE notifiable_type = ? AND notifiable_id = ?${searchSql}`,
    [USER_MORPH_TYPE, userId, ...searchValues],
  );
  const [rows] = await pool.query<NotificationRow[]>(
    `SELECT id, data, read_at, DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') AS created_at
       FROM notifications WHERE notifiable_type = ? AND notifiable_id = ?${searchSql}
      ORDER BY created_at DESC LIMIT ? OFFSET ?`,
    [USER_MORPH_TYPE, userId, ...searchValues, pageSize, (page - 1) * pageSize],
  );
  if (!summaries[0]) throw new Error("Notification summary query returned no result.");
  if (!matches[0]) throw new Error("Notification search count query returned no result.");
  return {
    total: Number(summaries[0].total),
    matched: Number(matches[0].total),
    unread: Number(summaries[0].unread),
    notifications: rows.map((row) => {
      const data: unknown = JSON.parse(row.data);
      if (!data || typeof data !== "object" || Array.isArray(data)) {
        throw new Error(`Notification ${row.id} has invalid data.`);
      }
      return { id: row.id, data: data as NotificationData, isUnread: row.read_at === null, createdAt: row.created_at };
    }),
  };
}
