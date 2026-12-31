import "server-only";
import type { RowDataPacket } from "mysql2";
import { pool } from "@/lib/db";

export async function getSystemSettings(): Promise<Record<string, string | null>> {
  const [rows] = await pool.query<(RowDataPacket & { key: string; value: string | null })[]>(
    "SELECT `key`, `value` FROM system_settings",
  );
  return Object.fromEntries(rows.map((row) => [row.key, row.value]));
}
