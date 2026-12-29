import { getRecordsPerPage } from "@/features/settings/records-per-page";
import "server-only";

import type { RowDataPacket } from "mysql2";
import { manilaToday } from "@/lib/dates";
import { pool } from "@/lib/db";
import type {
  ResidentDetail,
  ResidentFilter,
  ResidentHousehold,
  ResidentListRow,
} from "@/features/residents/types";
import { formatMobileForInput, splitBarangayAddress } from "@/features/residents/validation";
import { residentNameSearch } from "@/features/residents/search";



type ResidentRow = RowDataPacket & {
  id: number;
  household_id: number | null;
  is_household_head: number;
  relationship_to_head: string | null;
  first_name: string;
  middle_name: string | null;
  last_name: string;
  suffix: string | null;
  birth_date: string | null;
  gender: string | null;
  contact_number: string | null;
  email: string | null;
  household_address: string | null;
  civil_status: string | null;
  philhealth_number: string | null;
  status: string | null;
  created_at: Date | string | null;
  updated_at: Date | string | null;
  household_code: string | null;
  household_head_name: string | null;
  household_address_value: string | null;
  household_contact_number: string | null;
};

type CountRow = RowDataPacket & { total: number | string };

function timestamp(value: Date | string | null): string | null {
  if (value === null) return null;
  if (value instanceof Date) return value.toISOString();
  return value;
}

function fullName(row: Pick<ResidentRow, "first_name" | "middle_name" | "last_name" | "suffix">): string {
  return [
    row.first_name,
    row.middle_name,
    `${row.last_name}${row.suffix ? `, ${row.suffix}` : ""}`,
  ]
    .filter(Boolean)
    .join(" ");
}

function shiftYearsNoOverflow(dateKey: string, years: number): string {
  const date = new Date(`${dateKey}T00:00:00.000Z`);
  const month = date.getUTCMonth();
  const day = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCFullYear(date.getUTCFullYear() - years);
  const lastDay = new Date(Date.UTC(date.getUTCFullYear(), month + 1, 0)).getUTCDate();
  date.setUTCMonth(month, Math.min(day, lastDay));
  return date.toISOString().slice(0, 10);
}

function buildWhere(search: string, filter: ResidentFilter | ""): { sql: string; values: (string | number)[] } {
  const clauses: string[] = [];
  const values: (string | number)[] = [];

  if (search) {
    const pattern = `%${search}%`;
    const name = residentNameSearch(search);
    clauses.push(`(${name.sql} OR r.philhealth_number LIKE ? OR r.contact_number LIKE ?)`);
    values.push(...name.values, pattern, pattern);
  }

  const today = manilaToday();
  if (filter === "senior_age") {
    clauses.push("r.birth_date <= ?");
    values.push(shiftYearsNoOverflow(today, 60));
  } else if (filter === "senior_registered") {
    clauses.push(
      "EXISTS (SELECT 1 FROM senior_citizens sc WHERE sc.resident_id = r.id AND sc.senior_status = 'Active')",
    );
  } else if (filter === "pregnant") {
    clauses.push(
      "EXISTS (SELECT 1 FROM maternal_cares mc WHERE mc.resident_id = r.id AND mc.pregnancy_status = 'Pregnant' AND mc.actual_delivery_date IS NULL)",
    );
  } else if (filter === "children_18" || filter === "children_5") {
    const minimumAge = filter === "children_18" ? 19 : 6;
    clauses.push("r.birth_date > ? AND r.birth_date <= ?");
    values.push(shiftYearsNoOverflow(today, minimumAge), today);
  }

  return { sql: clauses.length ? `WHERE ${clauses.join(" AND ")}` : "", values };
}

export async function getResidentDirectory({
  search,
  filter,
  page,
}: {
  search: string;
  filter: ResidentFilter | "";
  page: number;
}): Promise<{ residents: ResidentListRow[]; total: number; page: number; pageSize: number }> {
  const pageSize = await getRecordsPerPage();
  const where = buildWhere(search, filter);
  const [countRows] = await pool.query<CountRow[]>(
    `SELECT COUNT(*) AS total FROM residents r ${where.sql}`,
    where.values,
  );
  const total = Number(countRows[0]?.total ?? 0);
  const offset = (page - 1) * pageSize;
  const [rows] = await pool.query<ResidentRow[]>(
    `SELECT r.id,
            r.first_name,
            r.last_name,
            r.middle_name,
            r.suffix,
            r.email,
            r.gender,
            DATE_FORMAT(r.birth_date, '%Y-%m-%d') AS birth_date,
            r.contact_number,
            r.household_address,
            r.status,
            r.created_at
       FROM residents r
       ${where.sql}
      ORDER BY r.created_at DESC
      LIMIT ? OFFSET ?`,
    [...where.values, pageSize, offset],
  );

  return {
    residents: rows.map((row) => ({
      id: Number(row.id),
      firstName: row.first_name,
      lastName: row.last_name,
      fullName: fullName(row),
      email: row.email,
      gender: row.gender,
      birthDate: row.birth_date,
      contactNumber: row.contact_number,
      address: row.household_address,
      status: row.status,
      createdAt: timestamp(row.created_at),
    })),
    total,
    page,
    pageSize: pageSize,
  };
}

export async function getResidentHouseholds(): Promise<ResidentHousehold[]> {
  const [rows] = await pool.query<
    (RowDataPacket & {
      id: number;
      household_code: string;
      household_head_name: string;
      address: string;
      contact_number: string | null;
    })[]
  >("SELECT id, household_code, household_head_name, address, contact_number FROM households ORDER BY household_code");

  return rows.map((row) => ({
    id: Number(row.id),
    householdCode: row.household_code,
    headName: row.household_head_name,
    address: row.address,
    contactNumber: row.contact_number,
  }));
}

export async function getResident(id: number): Promise<ResidentDetail | null> {
  const [rows] = await pool.query<ResidentRow[]>(
    `SELECT r.id,
            r.household_id,
            r.is_household_head,
            r.relationship_to_head,
            r.first_name,
            r.middle_name,
            r.last_name,
            r.suffix,
            DATE_FORMAT(r.birth_date, '%Y-%m-%d') AS birth_date,
            r.gender,
            r.contact_number,
            r.email,
            r.household_address,
            r.civil_status,
            r.philhealth_number,
            r.status,
            r.created_at,
            r.updated_at,
            h.household_code,
            h.household_head_name,
            h.address AS household_address_value,
            h.contact_number AS household_contact_number
       FROM residents r
       LEFT JOIN households h ON h.id = r.household_id
      WHERE r.id = ?
      LIMIT 1`,
    [id],
  );
  const row = rows[0];
  if (!row) return null;

  const addressParts = splitBarangayAddress(row.household_address);
  return {
    id: Number(row.id),
    household_id: row.household_id === null ? "" : String(row.household_id),
    is_household_head: row.is_household_head ? "1" : "0",
    relationship_to_head: row.relationship_to_head ?? "",
    first_name: row.first_name,
    middle_name: row.middle_name ?? "",
    last_name: row.last_name,
    suffix: row.suffix ?? "",
    birth_date: row.birth_date ?? "",
    gender: row.gender ?? "",
    contact_number: formatMobileForInput(row.contact_number),
    email: row.email ?? "",
    household_address: row.household_address ?? "",
    purok: addressParts.purok ?? "",
    civil_status: row.civil_status ?? "",
    philhealth_number: row.philhealth_number ?? "",
    status: row.status ?? "",
    fullName: fullName(row),
    createdAt: timestamp(row.created_at),
    updatedAt: timestamp(row.updated_at),
    household:
      row.household_code === null
        ? null
        : {
            id: Number(row.household_id),
            householdCode: row.household_code,
            headName: row.household_head_name ?? "",
            address: row.household_address_value ?? "",
            contactNumber: row.household_contact_number,
          },
  };
}

type SummaryRow = RowDataPacket & {
  total: number | string;
  seniors: number | string | null;
  active: number | string | null;
};

export async function getResidentSummary(): Promise<{ total: number; seniors: number; active: number }> {
  // Same senior cutoff as the "Senior Citizens (60+)" filter
  const seniorCutoff = shiftYearsNoOverflow(manilaToday(), 60);
  const [rows] = await pool.query<SummaryRow[]>(
    `SELECT COUNT(*) AS total,
            COALESCE(SUM(CASE WHEN r.birth_date <= ? THEN 1 ELSE 0 END), 0) AS seniors,
            COALESCE(SUM(CASE WHEN r.status = 'Active' THEN 1 ELSE 0 END), 0) AS active
       FROM residents r`,
    [seniorCutoff],
  );
  const row = rows[0];
  return {
    total: Number(row?.total ?? 0),
    seniors: Number(row?.seniors ?? 0),
    active: Number(row?.active ?? 0),
  };
}
