import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";
import { getSession } from "@/lib/session";
import { pool } from "@/lib/db";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT id, household_code, household_head_name, address FROM households WHERE status = 'Active' ORDER BY household_head_name"
  );
  return NextResponse.json({ households: rows });
}
