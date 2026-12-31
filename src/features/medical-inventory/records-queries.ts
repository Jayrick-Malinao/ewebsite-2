import "server-only";

import type { RowDataPacket } from "mysql2";
import { pool } from "@/lib/db";
import { residentName } from "@/features/health-visits/queries";

export type StockOutRecord = {
  id: number;
  medicine_name: string;
  expiry_date: string;
  quantity: number;
  method: string;
  purpose: string;
  released_at: string;
  resident_name: string;
  released_by: string | null;
};

export type StockInRecord = {
  id: number;
  medicine_name: string;
  expiry_date: string;
  quantity: number;
  created_at: string;
};

export async function getStockOutRecords(limit = 10): Promise<StockOutRecord[]> {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT t.id, mi.medicine_name,
            DATE_FORMAT(mi.expiry_date, '%Y-%m-%d') AS expiry_date,
            t.quantity, t.method, t.purpose,
            DATE_FORMAT(t.released_at, '%Y-%m-%d %H:%i') AS released_at,
            r.first_name, r.middle_name, r.last_name, r.suffix,
            u.name AS released_by
       FROM medical_inventory_transactions t
       JOIN medical_inventories mi ON mi.id = t.medical_inventory_id
       JOIN residents r ON r.id = t.resident_id
       LEFT JOIN users u ON u.id = t.released_by_id
      ORDER BY t.released_at DESC, t.id DESC
      LIMIT ?`,
    [limit],
  );
  return rows.map((row) => ({
    id: Number(row.id),
    medicine_name: String(row.medicine_name),
    expiry_date: String(row.expiry_date),
    quantity: Number(row.quantity),
    method: String(row.method),
    purpose: String(row.purpose),
    released_at: String(row.released_at),
    resident_name: residentName(row as unknown as Parameters<typeof residentName>[0]),
    released_by: row.released_by ? String(row.released_by) : null,
  }));
}

export async function getStockInRecords(limit = 10): Promise<StockInRecord[]> {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT id, medicine_name,
            DATE_FORMAT(expiry_date, '%Y-%m-%d') AS expiry_date,
            quantity,
            DATE_FORMAT(created_at, '%Y-%m-%d %H:%i') AS created_at
       FROM medical_inventories
      WHERE deleted_at IS NULL
      ORDER BY created_at DESC, id DESC
      LIMIT ?`,
    [limit],
  );
  return rows.map((row) => ({
    id: Number(row.id),
    medicine_name: String(row.medicine_name),
    expiry_date: String(row.expiry_date),
    quantity: Number(row.quantity),
    created_at: String(row.created_at ?? ""),
  }));
}
