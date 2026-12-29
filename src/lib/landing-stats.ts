import type { RowDataPacket } from "mysql2";
import { pool } from "@/lib/db";
import type { LandingStats } from "@/components/landing/AnalyticsShowcase";

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const SMALL_GROUP_LIMIT = 5;

// Today's date in Manila as YYYY-MM-DD
function manilaToday(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

async function scalar(sql: string, params: (string | number)[] = []): Promise<number> {
  const [rows] = await pool.query<RowDataPacket[]>(sql, params);
  return Number(rows[0]?.total ?? 0);
}

// Hide a whole breakdown if any group is too small to show publicly
function hideIfSmall(counts: Record<string, number>): Record<string, number> | null {
  return Object.values(counts).some((c) => c > 0 && c < SMALL_GROUP_LIMIT) ? null : counts;
}

function bucket(value: string | null, map: Record<string, string>, fallback: string): string {
  return map[(value ?? "").trim().toLowerCase()] ?? fallback;
}

export async function getLandingStats(): Promise<LandingStats> {
  const today = manilaToday();
  const year = Number(today.slice(0, 4));
  const yearStart = `${year}-01-01`;
  const nextYearStart = `${year + 1}-01-01`;

  // Residents grouped by gender and status
  const [groupRows] = await pool.query<RowDataPacket[]>(
    "SELECT gender, status, COUNT(*) AS total FROM residents GROUP BY gender, status"
  );

  const gender: Record<string, number> = { Male: 0, Female: 0, "Other / Unspecified": 0 };
  const status: Record<string, number> = { Active: 0, Inactive: 0, "Unknown status": 0 };
  let residents = 0;

  for (const row of groupRows) {
    const count = Number(row.total);
    residents += count;
    gender[bucket(row.gender, { male: "Male", female: "Female" }, "Other / Unspecified")] += count;
    status[bucket(row.status, { active: "Active", inactive: "Inactive" }, "Unknown status")] += count;
  }

  // Health visits per month for the current year
  const [visitRows] = await pool.query<RowDataPacket[]>(
    `SELECT MONTH(visit_date) AS month, COUNT(*) AS total
       FROM health_visits
      WHERE visit_date >= ? AND visit_date < ?
      GROUP BY MONTH(visit_date)`,
    [yearStart, nextYearStart]
  );

  const monthCounts = new Array<number>(12).fill(0);
  for (const row of visitRows) {
    monthCounts[Number(row.month) - 1] += Number(row.total);
  }

  const [
    households,
    events,
    upcomingEvents,
    inventory,
    healthRecords,
    immunizations,
    maternalCare,
    childHealth,
    seniorCitizens,
  ] = await Promise.all([
    scalar("SELECT COUNT(*) AS total FROM households"),
    scalar("SELECT COUNT(*) AS total FROM events"),
    scalar("SELECT COUNT(*) AS total FROM events WHERE event_date >= ?", [today]),
    scalar("SELECT COUNT(*) AS total FROM medical_inventories WHERE deleted_at IS NULL"),
    scalar("SELECT COUNT(*) AS total FROM health_records"),
    scalar("SELECT COUNT(*) AS total FROM immunizations"),
    scalar("SELECT COUNT(*) AS total FROM maternal_cares"),
    scalar("SELECT COUNT(*) AS total FROM child_healths"),
    scalar("SELECT COUNT(*) AS total FROM senior_citizens"),
  ]);

  const healthTotal = healthRecords + immunizations + maternalCare + childHealth + seniorCitizens;

  return {
    visitYear: year,
    monthlyVisits: monthCounts.map((count, i) => ({ label: MONTH_LABELS[i], count })),
    gender: hideIfSmall(gender),
    status: hideIfSmall(status),
    residents,
    households,
    healthEntries: healthTotal >= SMALL_GROUP_LIMIT ? healthTotal : null,
    events,
    upcomingEvents,
    inventory,
  };
}