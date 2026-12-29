import "server-only";

import type { RowDataPacket } from "mysql2";
import { pool } from "@/lib/db";
import type { ScheduleEvent } from "./types";

type EventRow = RowDataPacket & ScheduleEvent;
type CountRow = RowDataPacket & { total: number };

export async function getScheduleEvent(id: number): Promise<ScheduleEvent | null> {
  const [rows] = await pool.query<EventRow[]>(
    "SELECT id, title, event_type, DATE_FORMAT(event_date, '%Y-%m-%d') AS event_date, start_time, end_time, location, description FROM events WHERE id = ?", [id],
  );
  return rows[0] ?? null;
}

export async function getSchedule(month: string, today: string) {
  const [year, monthNumber] = month.split("-").map(Number);
  const lastDay = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  const fields = "id, title, event_type, DATE_FORMAT(event_date, '%Y-%m-%d') AS event_date, start_time, end_time, location, description";
  const [[counts], [events], [upcoming]] = await Promise.all([
    pool.query<CountRow[]>("SELECT COUNT(*) AS total FROM events"),
    pool.query<EventRow[]>(`SELECT ${fields} FROM events WHERE event_date BETWEEN ? AND ? ORDER BY event_date, start_time`, [`${month}-01`, `${month}-${String(lastDay).padStart(2, "0")}`]),
    pool.query<EventRow[]>(`SELECT ${fields} FROM events WHERE event_date >= ? ORDER BY event_date, start_time LIMIT 10`, [today]),
  ]);
  if (!counts[0]) throw new Error("Schedule count query returned no result.");
  return { total: Number(counts[0].total), events, upcoming };
}
