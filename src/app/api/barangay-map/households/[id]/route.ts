import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";
import { getSession } from "@/lib/session";
import { pool } from "@/lib/db";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const householdId = Number(id);
  if (!Number.isInteger(householdId) || householdId <= 0) {
    return NextResponse.json({ error: "Invalid household" }, { status: 400 });
  }

  const [households] = await pool.query<RowDataPacket[]>(
    "SELECT id, household_code, household_head_name, address, contact_number FROM households WHERE id = ?",
    [householdId]
  );
  if (!households[0]) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const [members] = await pool.query<RowDataPacket[]>(
    "SELECT id, first_name, middle_name, last_name, suffix, relationship_to_head, is_household_head, gender FROM residents WHERE household_id = ? ORDER BY is_household_head DESC, last_name, first_name",
    [householdId]
  );
  return NextResponse.json({ household: households[0], members });
}
