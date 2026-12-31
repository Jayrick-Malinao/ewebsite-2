import "server-only";

import type { RowDataPacket } from "mysql2";
import { pool } from "@/lib/db";

export type EventProgressRow = { year: number; month: number; completed: number; upcoming: number };

type ProgressRow = RowDataPacket & {
  year: number;
  month: number;
  completed: number | string | null;
  upcoming: number | string | null;
};

export async function getEventProgress(today: string): Promise<EventProgressRow[]> {
  const [rows] = await pool.query<ProgressRow[]>(
    `SELECT YEAR(event_date) AS year, MONTH(event_date) AS month,
            COALESCE(SUM(CASE WHEN event_date < ? THEN 1 ELSE 0 END), 0) AS completed,
            COALESCE(SUM(CASE WHEN event_date >= ? THEN 1 ELSE 0 END), 0) AS upcoming
       FROM events
      GROUP BY YEAR(event_date), MONTH(event_date)
      ORDER BY year, month`,
    [today, today],
  );
  return rows.map((row) => ({
    year: Number(row.year),
    month: Number(row.month),
    completed: Number(row.completed ?? 0),
    upcoming: Number(row.upcoming ?? 0),
  }));
}
