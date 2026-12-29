import "server-only";

import type { RowDataPacket } from "mysql2";
import { pool } from "@/lib/db";

export const REPORT_SLUGS = [
  "resident",
  "maternal-care",
  "child-health",
  "immunization",
  "health-visit",
  "inventory",
  "event",
] as const;

export type ReportSlug = (typeof REPORT_SLUGS)[number];

export function isReportSlug(value: string): value is ReportSlug {
  return (REPORT_SLUGS as readonly string[]).includes(value);
}

export const REPORT_TITLES: Record<ReportSlug, string> = {
  resident: "Resident Reports",
  "maternal-care": "Maternal Care Reports",
  "child-health": "Child Health Reports",
  immunization: "Immunization Reports",
  "health-visit": "Health Visit Reports",
  inventory: "Inventory Reports",
  event: "Event Reports",
};

export const PERIODS = [
  { value: "all", label: "All" },
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
  { value: "quarterly", label: "Quarterly" },
  { value: "annually", label: "Annually" },
  { value: "custom", label: "Custom range" },
] as const;

export type Period = (typeof PERIODS)[number]["value"];

export type DateRange = { period: Period; from: string | null; to: string | null; label: string };
export type ReportColumn = { key: string; label: string };
export type ReportRow = Record<string, string | number | null>;
export type ReportRecords = {
  slug: ReportSlug;
  title: string;
  columns: ReportColumn[];
  rows: ReportRow[];
  hasDate: boolean;
  range: DateRange;
};

type Definition = {
  columns: ReportColumn[];
  select: string;
  from: string;
  where: string;
  dateColumn: string | null;
  order: string;
};

const DEFINITIONS: Record<ReportSlug, Definition> = {
  resident: {
    columns: [
      { key: "name", label: "Name" },
      { key: "gender", label: "Gender" },
      { key: "birth_date", label: "Birth date" },
      { key: "civil_status", label: "Civil status" },
      { key: "status", label: "Status" },
      { key: "household_code", label: "Household" },
      { key: "registered", label: "Registered" },
    ],
    select: `CONCAT_WS(', ', r.last_name, CONCAT_WS(' ', r.first_name, NULLIF(r.middle_name, ''))) AS name, r.gender,
      DATE_FORMAT(r.birth_date, '%Y-%m-%d') AS birth_date, r.civil_status, r.status,
      h.household_code, DATE_FORMAT(r.created_at, '%Y-%m-%d') AS registered`,
    from: "residents r LEFT JOIN households h ON h.id = r.household_id",
    where: "1 = 1",
    dateColumn: "DATE(r.created_at)",
    order: "r.last_name ASC, r.first_name ASC",
  },
  "maternal-care": {
    columns: [
      { key: "resident_name", label: "Resident" },
      { key: "pregnancy_number", label: "Pregnancy no." },
      { key: "pregnancy_status", label: "Status" },
      { key: "last_prenatal_visit", label: "Last prenatal visit" },
      { key: "prenatal_visit_count", label: "Prenatal visits" },
      { key: "expected_delivery_date", label: "Expected delivery" },
      { key: "actual_delivery_date", label: "Actual delivery" },
      { key: "delivery_type", label: "Delivery type" },
      { key: "place_of_delivery", label: "Place of delivery" },
      { key: "birth_outcome", label: "Birth outcome" },
    ],
    select: `CONCAT_WS(' ', r.first_name, r.last_name) AS resident_name, m.pregnancy_number, m.pregnancy_status,
      DATE_FORMAT(m.last_prenatal_visit, '%Y-%m-%d') AS last_prenatal_visit, m.prenatal_visit_count,
      DATE_FORMAT(m.expected_delivery_date, '%Y-%m-%d') AS expected_delivery_date,
      DATE_FORMAT(m.actual_delivery_date, '%Y-%m-%d') AS actual_delivery_date,
      m.delivery_type, m.place_of_delivery, m.birth_outcome`,
    from: "maternal_cares m JOIN residents r ON r.id = m.resident_id",
    where: "1 = 1",
    dateColumn: "DATE(m.last_prenatal_visit)",
    order: "m.last_prenatal_visit DESC",
  },
  "child-health": {
    columns: [
      { key: "resident_name", label: "Child" },
      { key: "assessment_date", label: "Assessment date" },
      { key: "weight_kg", label: "Weight (kg)" },
      { key: "height_cm", label: "Height (cm)" },
      { key: "nutritional_status", label: "Nutritional status" },
      { key: "breastfeeding_status", label: "Breastfeeding" },
      { key: "vitamin_a_status", label: "Vitamin A" },
      { key: "deworming_status", label: "Deworming" },
    ],
    select: `CONCAT_WS(' ', r.first_name, r.last_name) AS resident_name,
      DATE_FORMAT(c.assessment_date, '%Y-%m-%d') AS assessment_date, c.weight_kg, c.height_cm,
      c.nutritional_status, c.breastfeeding_status, c.vitamin_a_status, c.deworming_status`,
    from: "child_healths c JOIN residents r ON r.id = c.resident_id",
    where: "1 = 1",
    dateColumn: "DATE(c.assessment_date)",
    order: "c.assessment_date DESC",
  },
  immunization: {
    columns: [
      { key: "resident_name", label: "Resident" },
      { key: "vaccine_name", label: "Vaccine" },
      { key: "vaccine_type", label: "Type" },
      { key: "dose_number", label: "Dose" },
      { key: "date_administered", label: "Date given" },
      { key: "next_dose_date", label: "Next dose" },
      { key: "batch_number", label: "Batch no." },
      { key: "administered_by", label: "Administered by" },
    ],
    select: `CONCAT_WS(' ', r.first_name, r.last_name) AS resident_name, i.vaccine_name, i.vaccine_type,
      i.dose_number, DATE_FORMAT(i.date_administered, '%Y-%m-%d') AS date_administered,
      DATE_FORMAT(i.next_dose_date, '%Y-%m-%d') AS next_dose_date, i.batch_number, i.administered_by`,
    from: "immunizations i JOIN residents r ON r.id = i.resident_id",
    where: "1 = 1",
    dateColumn: "DATE(i.date_administered)",
    order: "i.date_administered DESC",
  },
  "health-visit": {
    columns: [
      { key: "resident_name", label: "Resident" },
      { key: "visit_date", label: "Visit date" },
      { key: "visit_type", label: "Visit type" },
      { key: "chief_complaint", label: "Chief complaint" },
      { key: "assessment", label: "Assessment" },
      { key: "treatment", label: "Treatment" },
      { key: "attended_by", label: "Attended by" },
    ],
    select: `CONCAT_WS(' ', r.first_name, r.last_name) AS resident_name,
      DATE_FORMAT(v.visit_date, '%Y-%m-%d') AS visit_date, v.visit_type, v.chief_complaint,
      v.assessment, v.treatment, v.attended_by`,
    from: "health_visits v JOIN residents r ON r.id = v.resident_id",
    where: "1 = 1",
    dateColumn: "DATE(v.visit_date)",
    order: "v.visit_date DESC",
  },
  inventory: {
    columns: [
      { key: "medicine_name", label: "Medicine" },
      { key: "expiry_date", label: "Expiry date" },
      { key: "quantity", label: "Quantity" },
    ],
    select: `m.medicine_name, DATE_FORMAT(m.expiry_date, '%Y-%m-%d') AS expiry_date, m.quantity`,
    from: "medical_inventories m",
    where: "m.deleted_at IS NULL",
    dateColumn: null,
    order: "m.expiry_date ASC",
  },
  event: {
    columns: [
      { key: "title", label: "Title" },
      { key: "event_type", label: "Type" },
      { key: "event_date", label: "Date" },
      { key: "start_time", label: "Start" },
      { key: "end_time", label: "End" },
      { key: "location", label: "Location" },
    ],
    select: `e.title, e.event_type, DATE_FORMAT(e.event_date, '%Y-%m-%d') AS event_date,
      TIME_FORMAT(e.start_time, '%H:%i') AS start_time, TIME_FORMAT(e.end_time, '%H:%i') AS end_time,
      e.location`,
    from: "events e",
    where: "1 = 1",
    dateColumn: "DATE(e.event_date)",
    order: "e.event_date DESC",
  },
};

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function manilaToday(): Date {
  const shifted = new Date(Date.now() + 8 * 60 * 60 * 1000);
  return new Date(Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth(), shifted.getUTCDate()));
}

function iso(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function isValidDate(value: string): boolean {
  if (!DATE_RE.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && iso(date) === value;
}

export function resolveRange(periodRaw?: string | null, fromRaw?: string | null, toRaw?: string | null): DateRange {
  const period = (PERIODS.find((p) => p.value === periodRaw)?.value ?? "all") as Period;
  const today = manilaToday();
  const year = today.getUTCFullYear();
  const month = today.getUTCMonth();

  if (period === "all") return { period, from: null, to: null, label: "All records" };

  if (period === "daily") {
    const day = iso(today);
    return { period, from: day, to: day, label: `Today (${day})` };
  }

  if (period === "weekly") {
    const start = new Date(today.getTime() - 6 * 86400000);
    return { period, from: iso(start), to: iso(today), label: `Last 7 days (${iso(start)} to ${iso(today)})` };
  }

  if (period === "monthly") {
    const start = new Date(Date.UTC(year, month, 1));
    const end = new Date(Date.UTC(year, month + 1, 0));
    return { period, from: iso(start), to: iso(end), label: `This month (${iso(start)} to ${iso(end)})` };
  }

  if (period === "quarterly") {
    const quarterStart = Math.floor(month / 3) * 3;
    const start = new Date(Date.UTC(year, quarterStart, 1));
    const end = new Date(Date.UTC(year, quarterStart + 3, 0));
    return { period, from: iso(start), to: iso(end), label: `This quarter (${iso(start)} to ${iso(end)})` };
  }

  if (period === "annually") {
    return { period, from: `${year}-01-01`, to: `${year}-12-31`, label: `This year (${year})` };
  }

  // custom
  const from = fromRaw ?? "";
  const to = toRaw ?? "";
  if (isValidDate(from) && isValidDate(to) && from <= to) {
    return { period, from, to, label: `Custom range (${from} to ${to})` };
  }
  return { period, from: null, to: null, label: "Custom range: choose a start and end date" };
}

export async function getReportRecords(
  slug: ReportSlug,
  periodRaw?: string | null,
  fromRaw?: string | null,
  toRaw?: string | null,
): Promise<ReportRecords> {
  const definition = DEFINITIONS[slug];
  const range = resolveRange(periodRaw, fromRaw, toRaw);

  const params: string[] = [];
  let dateClause = "";
  if (definition.dateColumn && range.from && range.to) {
    dateClause = ` AND ${definition.dateColumn} BETWEEN ? AND ?`;
    params.push(range.from, range.to);
  }

  const sql = `SELECT ${definition.select} FROM ${definition.from} WHERE ${definition.where}${dateClause} ORDER BY ${definition.order}`;
  const [rows] = await pool.query<RowDataPacket[]>(sql, params);

  return {
    slug,
    title: REPORT_TITLES[slug],
    columns: definition.columns,
    rows: rows as unknown as ReportRow[],
    hasDate: definition.dateColumn !== null,
    range,
  };
}

export function toCsv(data: ReportRecords): string {
  const escape = (value: unknown) => {
    let text = value === null || value === undefined ? "" : String(value);
    if (/^[=+\-@]/.test(text)) text = `'${text}`;
    return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  const header = data.columns.map((column) => escape(column.label)).join(",");
  const lines = data.rows.map((row) => data.columns.map((column) => escape(row[column.key])).join(","));
  return [header, ...lines].join("\r\n");
}
