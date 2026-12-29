import "server-only";

import type { RowDataPacket } from "mysql2";
import { pool } from "@/lib/db";
import { manilaToday } from "@/lib/dates";

type CountRow = RowDataPacket & { total: number | string };
type VisitDayRow = RowDataPacket & { visit_day: string; visit_count: number | string };
type CountTable = "residents" | "households" | "health_visits" | "senior_citizens" | "announcements";

export type ChartRange = "day" | "week" | "month" | "year" | "all";

export type ChartPoint = {
  label: string;
  count: number;
};

export type VisitChartPeriod = {
  title: string;
  description: string;
  axis: string;
  points: ChartPoint[];
};

export type VisitChartData = Record<ChartRange, VisitChartPeriod>;

export type RecentResident = {
  id: number;
  firstName: string;
  fullName: string;
  gender: string;
  birthDate: string;
  createdAt: string | null;
};

export type RecentHealthVisit = {
  id: number;
  visitDate: string;
  visitType: string | null;
  residentName: string;
};

export type UpcomingEvent = {
  id: number;
  title: string;
  eventType: string;
  eventDate: string;
  startTime: string | null;
  location: string | null;
};

export type RecentAnnouncement = {
  id: number;
  title: string;
  createdAt: string | null;
};

function dateFromKey(dateKey: string): Date {
  return new Date(`${dateKey}T00:00:00.000Z`);
}

function dateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function shiftDate(dateKeyValue: string, days: number): string {
  const date = dateFromKey(dateKeyValue);
  date.setUTCDate(date.getUTCDate() + days);
  return dateKey(date);
}

function formatDay(dateKeyValue: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
  }).format(dateFromKey(dateKeyValue));
}

function formatYearDay(dateKeyValue: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(dateFromKey(dateKeyValue));
}

function countByDay(rows: VisitDayRow[]): Map<string, number> {
  return new Map(rows.map((row) => [row.visit_day, Number(row.visit_count)]));
}

function buildVisitChartData(today: string, visitsByDay: Map<string, number>): VisitChartData {
  const year = Number(today.slice(0, 4));
  const visitsByMonth = new Map<string, number>();
  const visitsByYear = new Map<number, number>();

  for (const [visitDay, count] of visitsByDay) {
    const month = visitDay.slice(0, 7);
    const visitYear = Number(visitDay.slice(0, 4));
    visitsByMonth.set(month, (visitsByMonth.get(month) ?? 0) + count);
    visitsByYear.set(visitYear, (visitsByYear.get(visitYear) ?? 0) + count);
  }

  const todayDate = dateFromKey(today);
  const dayPoints = Array.from({ length: 30 }, (_, index) => {
    const day = shiftDate(today, index - 29);
    return { label: formatDay(day), count: visitsByDay.get(day) ?? 0 };
  });

  const weekday = todayDate.getUTCDay();
  const daysSinceMonday = (weekday + 6) % 7;
  const weekStart = shiftDate(today, -daysSinceMonday);
  const weekPoints = Array.from({ length: 12 }, (_, index) => {
    const start = shiftDate(weekStart, (index - 11) * 7);
    const count = Array.from({ length: 7 }, (_, dayOffset) => {
      const day = shiftDate(start, dayOffset);
      return day <= today ? visitsByDay.get(day) ?? 0 : 0;
    }).reduce((sum, value) => sum + value, 0);

    return { label: formatYearDay(start), count };
  });

  const monthPoints = Array.from({ length: 12 }, (_, month) => {
    const monthDate = new Date(Date.UTC(year, month, 1));
    const monthKey = `${year}-${String(month + 1).padStart(2, "0")}`;
    return {
      label: new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" }).format(monthDate),
      count: visitsByMonth.get(monthKey) ?? 0,
    };
  });

  const yearPoints = Array.from({ length: 5 }, (_, index) => {
    const visitYear = year - 4 + index;
    return { label: String(visitYear), count: visitsByYear.get(visitYear) ?? 0 };
  });

  const allYears = [...visitsByYear.keys()];
  const firstYear = allYears.length ? Math.min(year, ...allYears) : year;
  const lastYear = allYears.length ? Math.max(year, ...allYears) : year;
  const allPoints = Array.from({ length: lastYear - firstYear + 1 }, (_, index) => {
    const visitYear = firstYear + index;
    return { label: String(visitYear), count: visitsByYear.get(visitYear) ?? 0 };
  });

  return {
    day: {
      title: "Daily Health Visits",
      description: "Health visits over the last 30 days, including today",
      axis: "Day",
      points: dayPoints,
    },
    week: {
      title: "Weekly Health Visits",
      description: "Health visits over the last 12 weeks, through today",
      axis: "Week starting Monday",
      points: weekPoints,
    },
    month: {
      title: "Monthly Health Visits",
      description: `Health visits recorded in ${year}`,
      axis: "Month",
      points: monthPoints,
    },
    year: {
      title: "Yearly Health Visits",
      description: "Health visits over the last 5 calendar years",
      axis: "Year",
      points: yearPoints,
    },
    all: {
      title: "All Health Visits",
      description: "All recorded health visits, grouped by year",
      axis: "Year",
      points: allPoints,
    },
  };
}

async function countRows(table: CountTable): Promise<number> {
  const [rows] = await pool.query<CountRow[]>(
    `SELECT COUNT(*) AS total FROM ${table}`
  );
  return Number(rows[0]?.total ?? 0);
}

async function recentResidents(): Promise<RecentResident[]> {
  const [rows] = await pool.query<
    (RowDataPacket & {
      id: number;
      first_name: string;
      middle_name: string | null;
      last_name: string;
      suffix: string | null;
      gender: string;
      birth_date: string;
      created_at: string | null;
    })[]
  >(
    `SELECT id, first_name, middle_name, last_name, suffix, gender,
            DATE_FORMAT(birth_date, '%Y-%m-%d') AS birth_date,
            DATE_FORMAT(created_at, '%b %d, %Y') AS created_at
       FROM residents
      ORDER BY created_at DESC
      LIMIT 5`
  );

  return rows.map((row) => {
    const name = [row.first_name, row.middle_name, row.last_name].filter(Boolean).join(" ");
    return {
      id: row.id,
      firstName: row.first_name,
      fullName: `${name}${row.suffix ? `, ${row.suffix}` : ""}`,
      gender: row.gender,
      birthDate: row.birth_date,
      createdAt: row.created_at,
    };
  });
}

export async function getAdminDashboardData() {
  const today = manilaToday();
  const [
    totalResidents,
    totalHouseholds,
    totalHealthVisits,
    totalSeniorCitizens,
    visitRows,
    recentVisitRows,
    recentResidentsList,
  ] = await Promise.all([
    countRows("residents"),
    countRows("households"),
    countRows("health_visits"),
    countRows("senior_citizens"),
    pool
      .query<VisitDayRow[]>(
        `SELECT DATE_FORMAT(visit_date, '%Y-%m-%d') AS visit_day,
                COUNT(*) AS visit_count
           FROM health_visits
          GROUP BY visit_day`
      )
      .then(([rows]) => rows),
    pool
      .query<
        (RowDataPacket & {
          id: number;
          visit_date: string;
          visit_type: string | null;
          first_name: string;
          middle_name: string | null;
          last_name: string;
          suffix: string | null;
        })[]
      >(
        `SELECT visits.id,
                DATE_FORMAT(visits.visit_date, '%b %d, %Y %h:%i %p') AS visit_date,
                visits.visit_type,
                residents.first_name,
                residents.middle_name,
                residents.last_name,
                residents.suffix
           FROM health_visits AS visits
           INNER JOIN residents ON residents.id = visits.resident_id
          ORDER BY visits.visit_date DESC
          LIMIT 5`
      )
      .then(([rows]) => rows),
    recentResidents(),
  ]);

  const visitsByDay = countByDay(visitRows);
  const recentHealthVisits: RecentHealthVisit[] = recentVisitRows.map((row) => {
    const name = [row.first_name, row.middle_name, row.last_name].filter(Boolean).join(" ");
    return {
      id: row.id,
      visitDate: row.visit_date,
      visitType: row.visit_type,
      residentName: `${name}${row.suffix ? `, ${row.suffix}` : ""}`,
    };
  });

  return {
    today,
    todayLabel: formatYearDay(today),
    totalResidents,
    totalHouseholds,
    totalHealthVisits,
    todayHealthVisits: visitsByDay.get(today) ?? 0,
    totalSeniorCitizens,
    visitChartData: buildVisitChartData(today, visitsByDay),
    recentHealthVisits,
    recentResidents: recentResidentsList,
  };
}

export async function getOfficialDashboardData() {
  const today = manilaToday();
  const [
    totalResidents,
    totalHouseholds,
    upcomingEventsCount,
    announcementCount,
    eventRows,
    recentResidentsList,
    announcementRows,
  ] = await Promise.all([
    countRows("residents"),
    countRows("households"),
    pool
      .query<CountRow[]>(
        "SELECT COUNT(*) AS total FROM events WHERE event_date >= ?",
        [today]
      )
      .then(([rows]) => Number(rows[0]?.total ?? 0)),
    countRows("announcements"),
    pool
      .query<
        (RowDataPacket & {
          id: number;
          title: string;
          event_type: string;
          event_date: string;
          start_time: string | null;
          location: string | null;
        })[]
      >(
        `SELECT id, title, event_type,
                DATE_FORMAT(event_date, '%Y-%m-%d') AS event_date,
                TIME_FORMAT(start_time, '%h:%i %p') AS start_time,
                location
           FROM events
          WHERE event_date >= ?
          ORDER BY event_date ASC, start_time ASC
          LIMIT 5`,
        [today]
      )
      .then(([rows]) => rows),
    recentResidents(),
    pool
      .query<
        (RowDataPacket & {
          id: number;
          title: string;
          created_at: string | null;
        })[]
      >(
        `SELECT id, title, DATE_FORMAT(created_at, '%b %d, %Y') AS created_at
           FROM announcements
          ORDER BY created_at DESC
          LIMIT 3`
      )
      .then(([rows]) => rows),
  ]);

  const upcomingEvents: UpcomingEvent[] = eventRows.map((row) => ({
    id: row.id,
    title: row.title,
    eventType: row.event_type,
    eventDate: row.event_date,
    startTime: row.start_time,
    location: row.location,
  }));

  const announcements: RecentAnnouncement[] = announcementRows.map((row) => ({
    id: row.id,
    title: row.title,
    createdAt: row.created_at,
  }));

  return {
    todayLabel: formatYearDay(today),
    totalResidents,
    totalHouseholds,
    upcomingEventsCount,
    announcementCount,
    upcomingEvents,
    recentResidents: recentResidentsList,
    announcements,
  };
}

export async function getHealthWorkerDashboardData() {
  const [totalResidents, totalHouseholds, totalSeniorCitizens, recentResidentsList] =
    await Promise.all([
      countRows("residents"),
      countRows("households"),
      countRows("senior_citizens"),
      recentResidents(),
    ]);

  return {
    todayLabel: formatYearDay(manilaToday()),
    totalResidents,
    totalHouseholds,
    totalSeniorCitizens,
    recentResidents: recentResidentsList,
  };
}
