import "server-only";

import type { RowDataPacket } from "mysql2";
import { pool } from "@/lib/db";
import { manilaToday } from "@/lib/dates";

type Summary = RowDataPacket & {
  residents: number;
  households: number;
  seniors: number;
  inventory: number;
  health_records: number;
  immunizations: number;
  maternal: number;
  children: number;
};
type Group = RowDataPacket & { label: string | null; total: number };
type Event = RowDataPacket & {
  id: number;
  title: string;
  event_type: string;
  event_date: string;
  start_time: string | null;
  location: string | null;
};
type Inventory = RowDataPacket & {
  id: number;
  medicine_name: string;
  quantity: number;
  expiry_date: string;
};

export async function getReportData() {
  const today = manilaToday();
  const cutoff = new Date(`${today}T00:00:00Z`);
  cutoff.setUTCDate(cutoff.getUTCDate() + 30);
  const [summaries, genders, statuses, events, inventory] = await Promise.all([
    pool.query<Summary[]>(`SELECT
      (SELECT COUNT(*) FROM residents) AS residents,
      (SELECT COUNT(*) FROM households) AS households,
      (SELECT COUNT(*) FROM senior_citizens) AS seniors,
      (SELECT COUNT(*) FROM medical_inventories WHERE deleted_at IS NULL) AS inventory,
      (SELECT COUNT(*) FROM health_records) AS health_records,
      (SELECT COUNT(*) FROM immunizations) AS immunizations,
      (SELECT COUNT(*) FROM maternal_cares) AS maternal,
      (SELECT COUNT(*) FROM child_healths) AS children`).then(([rows]) => rows),
    pool.query<Group[]>("SELECT gender AS label, COUNT(*) AS total FROM residents GROUP BY gender ORDER BY total DESC").then(([rows]) => rows),
    pool.query<Group[]>("SELECT status AS label, COUNT(*) AS total FROM residents GROUP BY status ORDER BY total DESC").then(([rows]) => rows),
    pool.query<Event[]>(`SELECT id, title, event_type, DATE_FORMAT(event_date, '%Y-%m-%d') AS event_date, start_time, location
      FROM events WHERE event_date >= ? ORDER BY event_date, start_time LIMIT 5`, [today]).then(([rows]) => rows),
    pool.query<Inventory[]>(`SELECT id, medicine_name, quantity, DATE_FORMAT(expiry_date, '%Y-%m-%d') AS expiry_date
      FROM medical_inventories WHERE deleted_at IS NULL AND expiry_date <= ? ORDER BY expiry_date LIMIT 5`,
      [cutoff.toISOString().slice(0, 10)]).then(([rows]) => rows),
  ]);
  if (!summaries[0]) throw new Error("Report summary query returned no result.");
  return {
    summary: summaries[0],
    genders: genders.map((item) => ({ label: item.label || "Not specified", total: Number(item.total) })),
    statuses: statuses.map((item) => ({ label: item.label || "Not specified", total: Number(item.total) })),
    events,
    inventory,
    today,
  };
}
