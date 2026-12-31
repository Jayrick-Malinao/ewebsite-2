import "server-only";

import type { RowDataPacket } from "mysql2";
import { pool } from "@/lib/db";
import type { ScheduleEvent } from "@/features/schedule/types";

export async function getCompletedEvents(today: string, limit = 10): Promise<ScheduleEvent[]> {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT id, title, event_type,
            DATE_FORMAT(event_date, '%Y-%m-%d') AS event_date,
            start_time, end_time, location, description
       FROM events
      WHERE event_date < ?
      ORDER BY event_date DESC, id DESC
      LIMIT ?`,
    [today, limit],
  );
  return rows as unknown as ScheduleEvent[];
}
