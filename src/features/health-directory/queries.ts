import "server-only";

import type { RowDataPacket } from "mysql2";
import { residentNameSearch } from "@/features/residents/search";
import { pool } from "@/lib/db";

export type HealthDirectoryKind = "records" | "visits";

export type HealthDirectoryRow = RowDataPacket & {
  id: number;
  resident_id: number;
  first_name: string;
  middle_name: string | null;
  last_name: string;
  suffix: string | null;
  status: string;
  household_address: string | null;
  blood_type: string | null;
  allergies: string | null;
  chronic_conditions: string | null;
  emergency_contact_name: string | null;
  emergency_contact_number: string | null;
  visit_date: string | null;
  visit_type: string | null;
};

type CountRow = RowDataPacket & { total: number };

export async function getHealthDirectory(kind: HealthDirectoryKind, search: string, page: number) {
  const table = kind === "records" ? "health_records" : "health_visits";
  const fields = kind === "records"
    ? "h.blood_type, h.allergies, h.chronic_conditions, h.emergency_contact_name, h.emergency_contact_number, NULL AS visit_date, NULL AS visit_type"
    : "NULL AS blood_type, NULL AS allergies, NULL AS chronic_conditions, NULL AS emergency_contact_name, NULL AS emergency_contact_number, DATE_FORMAT(h.visit_date, '%Y-%m-%d %H:%i:%s') AS visit_date, h.visit_type";
  const order = kind === "records" ? "h.created_at" : "h.visit_date";
  const name = search ? residentNameSearch(search) : null;
  const where = name
    ? `WHERE (${name.sql}${kind === "records" ? " OR r.philhealth_number LIKE ?" : ""})`
    : "";
  const values = name ? [...name.values, ...(kind === "records" ? [`%${search}%`] : [])] : [];
  const from = `FROM ${table} h INNER JOIN residents r ON r.id = h.resident_id ${where}`;
  const [counts] = await pool.query<CountRow[]>(`SELECT COUNT(*) AS total ${from}`, values);
  const [rows] = await pool.query<HealthDirectoryRow[]>(
    `SELECT h.id, h.resident_id, r.first_name, r.middle_name, r.last_name, r.suffix,
            r.status, r.household_address, ${fields}
       ${from} ORDER BY ${order} DESC LIMIT ? OFFSET ?`,
    [...values, 10, (page - 1) * 10],
  );
  if (!counts[0]) throw new Error("Health directory count query returned no result.");
  return { rows, total: Number(counts[0].total) };
}
