import "server-only";

import type { RowDataPacket } from "mysql2";
import { pool } from "@/lib/db";
import { manilaToday } from "@/lib/dates";

type Totals = RowDataPacket & { total: number; male: number; female: number; households: number };
type Group = RowDataPacket & { label: string; total: number };

const AGE_ORDER = ["0–4", "5–17", "18–59", "60+", "Unknown"];

export async function getPopulationAnalytics() {
  const today = manilaToday();
  const [totalsRows] = await pool.query<Totals[]>(`SELECT
      COUNT(*) AS total,
      COALESCE(SUM(LOWER(gender) = 'male'), 0) AS male,
      COALESCE(SUM(LOWER(gender) = 'female'), 0) AS female,
      (SELECT COUNT(*) FROM households) AS households
    FROM residents`);
  const [ageRows] = await pool.query<Group[]>(`SELECT
      CASE
        WHEN birth_date IS NULL THEN 'Unknown'
        WHEN TIMESTAMPDIFF(YEAR, birth_date, ?) <= 4 THEN '0–4'
        WHEN TIMESTAMPDIFF(YEAR, birth_date, ?) <= 17 THEN '5–17'
        WHEN TIMESTAMPDIFF(YEAR, birth_date, ?) <= 59 THEN '18–59'
        ELSE '60+'
      END AS label,
      COUNT(*) AS total
    FROM residents GROUP BY label`, [today, today, today]);
  const [statusRows] = await pool.query<Group[]>(
    "SELECT COALESCE(status, 'Unknown') AS label, COUNT(*) AS total FROM residents GROUP BY label ORDER BY total DESC",
  );
  const totals = totalsRows[0];
  if (!totals) throw new Error("Population totals query returned no result.");
  const total = Number(totals.total);
  const male = Number(totals.male);
  const female = Number(totals.female);
  const ageMap = new Map(ageRows.map((row) => [row.label, Number(row.total)]));
  return {
    total,
    households: Number(totals.households),
    male,
    female,
    genders: [
      { label: "Male", total: male },
      { label: "Female", total: female },
      { label: "Other / Unspecified", total: Math.max(0, total - male - female) },
    ],
    statuses: statusRows.map((row) => ({ label: row.label, total: Number(row.total) })),
    ages: AGE_ORDER.map((label) => ({ label, total: ageMap.get(label) ?? 0 })),
  };
}
