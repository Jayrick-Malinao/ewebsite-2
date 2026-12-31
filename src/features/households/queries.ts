import "server-only";

import type { RowDataPacket } from "mysql2";
import { pool } from "@/lib/db";

type CountRow = RowDataPacket & { total: number };
type Household = RowDataPacket & {
  id: number;
  household_code: string;
  household_head_name: string;
  address: string;
  contact_number: string | null;
  status: string;
};
type HouseholdRow = Household & { residents_count: number };

export type HouseholdMember = RowDataPacket & {
  id: number;
  is_household_head: number;
  relationship_to_head: string | null;
  first_name: string;
  middle_name: string | null;
  last_name: string;
  suffix: string | null;
  birth_date: string | null;
  gender: string;
  civil_status: string | null;
  contact_number: string | null;
  email: string | null;
  philhealth_number: string | null;
  household_address: string | null;
  status: string;
};

export async function getHousehold(id: number) {
  const [households] = await pool.query<Household[]>(
    `SELECT id, household_code, household_head_name, address, contact_number, status
       FROM households WHERE id = ?`,
    [id],
  );
  const household = households[0];
  if (!household) return null;
  const [members] = await pool.query<HouseholdMember[]>(
    `SELECT id, is_household_head, relationship_to_head, first_name, middle_name, last_name,
            suffix, DATE_FORMAT(birth_date, '%Y-%m-%d') AS birth_date, gender, civil_status,
            contact_number, email, philhealth_number, household_address, status
       FROM residents WHERE household_id = ? ORDER BY id`,
    [id],
  );
  return { household, members };
}

export async function getHouseholdDirectory(search: string, page: number) {
  const where = search
    ? "WHERE h.household_code LIKE ? OR h.household_head_name LIKE ? OR h.address LIKE ? OR h.contact_number LIKE ?"
    : "";
  const pattern = `%${search}%`;
  const values = search ? [pattern, pattern, pattern, pattern] : [];
  const [countRows] = await pool.query<CountRow[]>(
    `SELECT COUNT(*) AS total FROM households h ${where}`,
    values,
  );
  const [rows] = await pool.query<HouseholdRow[]>(
    `SELECT h.id, h.household_code, h.household_head_name, h.address,
            h.contact_number, h.status,
            (SELECT COUNT(*) FROM residents r WHERE r.household_id = h.id) AS residents_count
       FROM households h
       ${where}
      ORDER BY h.created_at DESC
      LIMIT ? OFFSET ?`,
    [...values, 10, (page - 1) * 10],
  );
  if (!countRows[0]) throw new Error("Household count query returned no result.");
  return { rows, total: Number(countRows[0].total) };
}
