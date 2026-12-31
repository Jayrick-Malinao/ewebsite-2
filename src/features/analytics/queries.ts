import "server-only";

import type { RowDataPacket } from "mysql2";
import { manilaToday } from "@/lib/dates";
import { pool } from "@/lib/db";

type PopulationRow = RowDataPacket & {
  total_residents: number | string;
  male_residents: number | string;
  female_residents: number | string;
  age_0_4: number | string;
  age_5_17: number | string;
  age_18_59: number | string;
  age_60_plus: number | string;
};

type CountRow = RowDataPacket & { total: number | string | null };
type AggregateRow = RowDataPacket & {
  label: string | null;
  total: number | string;
};

export type AnalyticsCount = {
  label: string;
  total: number;
};

export type AnalyticsEvent = {
  id: number;
  title: string;
  eventType: string;
  eventDate: string;
  startTime: string | null;
  location: string | null;
};

function toNumber(value: number | string | null): number {
  return Number(value ?? 0);
}

function toCounts(rows: AggregateRow[]): AnalyticsCount[] {
  return rows.map((row) => ({
    label: row.label ?? "Unknown",
    total: toNumber(row.total),
  }));
}

function shiftDate(dateKey: string, days: number): string {
  const date = new Date(`${dateKey}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export async function getAnalyticsData() {
  const today = manilaToday();
  const expiryCutoff = shiftDate(today, 30);

  const [
    populationRows,
    householdRows,
    statusRows,
    programRows,
    vaccineRows,
    immunizationActivityRows,
    maternalStatusRows,
    childNutritionRows,
    seniorLivingRows,
    seniorRows,
    inventoryRows,
    eventCountRows,
    eventTypeRows,
    upcomingEventRows,
  ] = await Promise.all([
    pool.query<PopulationRow[]>(
      `SELECT COUNT(*) AS total_residents,
              SUM(LOWER(gender) = 'male') AS male_residents,
              SUM(LOWER(gender) = 'female') AS female_residents,
              SUM(CASE WHEN TIMESTAMPDIFF(YEAR, birth_date, ?) <= 4 THEN 1 ELSE 0 END) AS age_0_4,
              SUM(CASE WHEN TIMESTAMPDIFF(YEAR, birth_date, ?) BETWEEN 5 AND 17 THEN 1 ELSE 0 END) AS age_5_17,
              SUM(CASE WHEN TIMESTAMPDIFF(YEAR, birth_date, ?) BETWEEN 18 AND 59 THEN 1 ELSE 0 END) AS age_18_59,
              SUM(CASE WHEN TIMESTAMPDIFF(YEAR, birth_date, ?) >= 60 THEN 1 ELSE 0 END) AS age_60_plus
         FROM residents`,
      [today, today, today, today]
    ).then(([rows]) => rows),
    pool.query<CountRow[]>("SELECT COUNT(*) AS total FROM households").then(([rows]) => rows),
    pool
      .query<AggregateRow[]>(
        `SELECT COALESCE(status, 'Unknown') AS label, COUNT(*) AS total
           FROM residents
          GROUP BY status
          ORDER BY total DESC`
      )
      .then(([rows]) => rows),
    pool
      .query<
        (RowDataPacket & {
          health_records: number | string;
          immunizations: number | string;
          maternal_care: number | string;
          child_health: number | string;
        })[]>(
        `SELECT (SELECT COUNT(*) FROM health_records) AS health_records,
                (SELECT COUNT(*) FROM immunizations) AS immunizations,
                (SELECT COUNT(*) FROM maternal_cares) AS maternal_care,
                (SELECT COUNT(*) FROM child_healths) AS child_health`
      )
      .then(([rows]) => rows),
    pool
      .query<AggregateRow[]>(
        `SELECT COALESCE(vaccine_name, 'Unknown') AS label, COUNT(*) AS total
           FROM immunizations
          GROUP BY vaccine_name
          ORDER BY total DESC`
      )
      .then(([rows]) => rows),
    pool
      .query<
        (RowDataPacket & { month: string; total: number | string })[]>(
        `SELECT DATE_FORMAT(date_administered, '%Y-%m') AS month,
                COUNT(*) AS total
           FROM immunizations
          WHERE date_administered IS NOT NULL
          GROUP BY month
          ORDER BY month`
      )
      .then(([rows]) => rows),
    pool
      .query<AggregateRow[]>(
        `SELECT COALESCE(pregnancy_status, 'Unknown') AS label, COUNT(*) AS total
           FROM maternal_cares
          GROUP BY pregnancy_status
          ORDER BY total DESC`
      )
      .then(([rows]) => rows),
    pool
      .query<AggregateRow[]>(
        `SELECT COALESCE(nutritional_status, 'Unknown') AS label, COUNT(*) AS total
           FROM child_healths
          GROUP BY nutritional_status
          ORDER BY total DESC`
      )
      .then(([rows]) => rows),
    pool
      .query<AggregateRow[]>(
        `SELECT COALESCE(living_arrangement, 'Unknown') AS label, COUNT(*) AS total
           FROM senior_citizens
          GROUP BY living_arrangement
          ORDER BY total DESC`
      )
      .then(([rows]) => rows),
    pool
      .query<
        (RowDataPacket & {
          total: number | string;
          pension: number | string | null;
        })[]>(
        `SELECT COUNT(*) AS total,
                SUM(receives_social_pension = 1) AS pension
           FROM senior_citizens`
      )
      .then(([rows]) => rows),
    pool
      .query<
        (RowDataPacket & {
          total_items: number | string;
          total_quantity: number | string | null;
          expired: number | string | null;
          expiring_soon: number | string | null;
          low_stock: number | string | null;
        })[]>(
        `SELECT COUNT(*) AS total_items,
                COALESCE(SUM(quantity), 0) AS total_quantity,
                SUM(CASE WHEN expiry_date <= ? THEN 1 ELSE 0 END) AS expired,
                SUM(CASE WHEN expiry_date > ? AND expiry_date <= ? THEN 1 ELSE 0 END) AS expiring_soon,
                SUM(CASE WHEN quantity <= 10 THEN 1 ELSE 0 END) AS low_stock
           FROM medical_inventories
          WHERE deleted_at IS NULL`,
        [today, today, expiryCutoff]
      )
      .then(([rows]) => rows),
    pool.query<CountRow[]>("SELECT COUNT(*) AS total FROM events").then(([rows]) => rows),
    pool
      .query<AggregateRow[]>(
        `SELECT COALESCE(event_type, 'Other') AS label, COUNT(*) AS total
           FROM events
          GROUP BY event_type
          ORDER BY total DESC`
      )
      .then(([rows]) => rows),
    pool
      .query<
        (RowDataPacket & {
          id: number;
          title: string;
          event_type: string;
          event_date: string;
          start_time: string | null;
          location: string | null;
        })[]>(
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
  ]);

  const population = populationRows[0];
  const totalResidents = toNumber(population?.total_residents ?? 0);
  const maleResidents = toNumber(population?.male_residents ?? 0);
  const femaleResidents = toNumber(population?.female_residents ?? 0);
  const ageGroups = [
    { label: "0–4 years", total: toNumber(population?.age_0_4 ?? 0) },
    { label: "5–17 years", total: toNumber(population?.age_5_17 ?? 0) },
    { label: "18–59 years", total: toNumber(population?.age_18_59 ?? 0) },
    { label: "60+ years", total: toNumber(population?.age_60_plus ?? 0) },
  ];
  ageGroups.push({
    label: "Unknown age",
    total: Math.max(0, totalResidents - ageGroups.reduce((sum, group) => sum + group.total, 0)),
  });

  const programCounts = programRows[0];
  const seniors = seniorRows[0];
  const inventory = inventoryRows[0];

  return {
    today,
    totalResidents,
    totalHouseholds: toNumber(householdRows[0]?.total ?? 0),
    maleResidents,
    femaleResidents,
    otherGenderResidents: Math.max(0, totalResidents - maleResidents - femaleResidents),
    ageGroups,
    genderSummary: [
      { label: "Male", total: maleResidents },
      { label: "Female", total: femaleResidents },
      { label: "Other / Unspecified", total: Math.max(0, totalResidents - maleResidents - femaleResidents) },
    ],
    residentStatusSummary: toCounts(statusRows),
    programCoverage: [
      { label: "Health Records", total: toNumber(programCounts?.health_records ?? 0) },
      { label: "Immunizations", total: toNumber(programCounts?.immunizations ?? 0) },
      { label: "Maternal Care", total: toNumber(programCounts?.maternal_care ?? 0) },
      { label: "Child Health", total: toNumber(programCounts?.child_health ?? 0) },
      { label: "Senior Citizens", total: toNumber(seniors?.total ?? 0) },
    ],
    immunizationByVaccine: toCounts(vaccineRows),
    immunizationActivity: immunizationActivityRows.map((row) => ({
      month: row.month,
      total: toNumber(row.total),
    })),
    maternalCareByStatus: toCounts(maternalStatusRows),
    childHealthByNutrition: toCounts(childNutritionRows),
    seniorCitizenByLivingArrangement: toCounts(seniorLivingRows),
    seniorCitizenPensionCount: toNumber(seniors?.pension ?? 0),
    totalSeniorCitizens: toNumber(seniors?.total ?? 0),
    inventory: {
      totalItems: toNumber(inventory?.total_items ?? 0),
      totalQuantity: toNumber(inventory?.total_quantity ?? 0),
      expired: toNumber(inventory?.expired ?? 0),
      expiringSoon: toNumber(inventory?.expiring_soon ?? 0),
      lowStock: toNumber(inventory?.low_stock ?? 0),
    },
    totalEvents: toNumber(eventCountRows[0]?.total ?? 0),
    eventsByType: toCounts(eventTypeRows),
    upcomingEvents: upcomingEventRows.map((row) => ({
      id: row.id,
      title: row.title,
      eventType: row.event_type,
      eventDate: row.event_date,
      startTime: row.start_time,
      location: row.location,
    })),
  };
}
