import "server-only";

import type { RowDataPacket } from "mysql2";
import { residentNameSearch } from "@/features/residents/search";
import { pool } from "@/lib/db";

export type ProgramKind = "immunizations" | "maternal-care" | "child-health" | "senior-citizens";

type ProgramConfig = { table: string; fields: string; order: string; searchColumns: string[]; join?: string };

const PROGRAM_QUERIES: Record<ProgramKind, ProgramConfig> = {
  immunizations: {
    table: "immunizations",
    fields: "p.vaccine_name, p.dose_number, DATE_FORMAT(p.date_administered, '%Y-%m-%d') AS date_administered, DATE_FORMAT(p.next_dose_date, '%Y-%m-%d') AS next_dose_date",
    order: "p.date_administered",
    searchColumns: ["p.vaccine_name", "p.vaccine_type", "p.dose_number"],
  },
  "maternal-care": {
    table: "maternal_cares",
    fields: "p.pregnancy_number, p.pregnancy_status, DATE_FORMAT(p.expected_delivery_date, '%Y-%m-%d') AS expected_delivery_date, p.prenatal_visit_count, p.delivery_type",
    order: "p.created_at",
    searchColumns: ["p.pregnancy_status", "p.delivery_type", "p.place_of_delivery"],
  },
  "child-health": {
    table: "child_healths",
    fields: "DATE_FORMAT(p.assessment_date, '%Y-%m-%d') AS assessment_date, p.weight_kg, p.height_cm, p.nutritional_status, p.vitamin_a_status, p.deworming_status",
    order: "p.assessment_date",
    searchColumns: ["p.nutritional_status", "p.breastfeeding_status", "p.deworming_status"],
  },
  "senior-citizens": {
    table: "senior_citizens",
    fields: "p.osca_id_number, h.address AS household_address",
    order: "p.created_at",
    searchColumns: ["p.osca_id_number", "p.classification", "p.senior_status", "r.contact_number"],
    join: "LEFT JOIN households h ON h.id = r.household_id",
  },
};

export type ProgramRow = RowDataPacket & {
  id: number;
  resident_id: number;
  first_name: string;
  middle_name: string | null;
  last_name: string;
  suffix: string | null;
  status: string;
  email: string | null;
  birth_date: string | null;
  vaccine_name?: string;
  dose_number?: string | null;
  date_administered?: string | null;
  next_dose_date?: string | null;
  pregnancy_number?: number | null;
  pregnancy_status?: string;
  expected_delivery_date?: string | null;
  prenatal_visit_count?: number | null;
  delivery_type?: string | null;
  assessment_date?: string | null;
  weight_kg?: string | null;
  height_cm?: string | null;
  nutritional_status?: string | null;
  vitamin_a_status?: string | null;
  deworming_status?: string | null;
  osca_id_number?: string | null;
  household_address?: string | null;
};

type CountRow = RowDataPacket & { total: number };

export async function getProgramDirectory(kind: ProgramKind, search: string, page: number) {
  const config = PROGRAM_QUERIES[kind];
  const name = search ? residentNameSearch(search) : null;
  const where = name ? `WHERE (${config.searchColumns.map((column) => `${column} LIKE ?`).join(" OR ")} OR ${name.sql})` : "";
  const values = name ? [...config.searchColumns.map(() => `%${search}%`), ...name.values] : [];
  const from = `FROM ${config.table} p JOIN residents r ON r.id = p.resident_id ${config.join ?? ""} ${where}`;
  const [counts] = await pool.query<CountRow[]>(`SELECT COUNT(*) AS total ${from}`, values);
  const [rows] = await pool.query<ProgramRow[]>(
    `SELECT p.id, p.resident_id, r.first_name, r.middle_name, r.last_name, r.suffix,
            r.status, r.email, DATE_FORMAT(r.birth_date, '%Y-%m-%d') AS birth_date, ${config.fields}
       ${from} ORDER BY ${config.order} DESC LIMIT ? OFFSET ?`,
    [...values, 10, (page - 1) * 10],
  );
  if (!counts[0]) throw new Error("Program directory count query returned no result.");
  return { rows, total: Number(counts[0].total) };
}
