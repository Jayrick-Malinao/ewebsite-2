import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";
import { getSession } from "@/lib/session";
import { pool } from "@/lib/db";

const MAP_ID = "esperanza";
const MAX_OBJECTS = 5000;
const DEFAULT_GRID = 30;

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT layout FROM barangay_map_layouts WHERE id = ?",
    [MAP_ID]
  );
  let layout: unknown = rows[0]?.layout ?? [];
  if (typeof layout === "string") layout = JSON.parse(layout);
  return NextResponse.json({ layout });
}

export async function PUT(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const input = body?.layout;
  const list = Array.isArray(input) ? input : input?.objects;
  if (!Array.isArray(list) || list.length > MAX_OBJECTS) {
    return NextResponse.json({ error: "Invalid layout" }, { status: 400 });
  }
  const stored = Array.isArray(input) ? list : { grid: input.grid ?? DEFAULT_GRID, objects: list };

  await pool.query(
    "INSERT INTO barangay_map_layouts (id, name, layout, updated_by) VALUES (?, 'Barangay Esperanza', ?, ?) ON DUPLICATE KEY UPDATE layout = VALUES(layout), updated_by = VALUES(updated_by)",
    [MAP_ID, JSON.stringify(stored), session.name]
  );
  return NextResponse.json({ ok: true });
}
