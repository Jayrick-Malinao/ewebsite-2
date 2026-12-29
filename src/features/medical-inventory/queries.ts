import "server-only";

import type { RowDataPacket } from "mysql2";
import { pool } from "@/lib/db";
import { residentName } from "@/features/health-visits/queries";

export type InventoryRow = RowDataPacket & {
  id: number;
  medicine_name: string;
  expiry_date: string;
  quantity: number;
  created_date: string | null;
};

export async function getMedicalInventory(): Promise<InventoryRow[]> {
  const [rows] = await pool.query<InventoryRow[]>(
    `SELECT id, medicine_name, DATE_FORMAT(expiry_date, '%Y-%m-%d') AS expiry_date, quantity,
            DATE_FORMAT(created_at, '%Y-%m-%d') AS created_date
       FROM medical_inventories
      WHERE deleted_at IS NULL AND quantity > 0
      ORDER BY expiry_date, medicine_name`,
  );
  return rows;
}

export async function getInventoryItem(id: number): Promise<InventoryRow | null> {
  const [rows] = await pool.query<InventoryRow[]>(
    "SELECT id, medicine_name, DATE_FORMAT(expiry_date, '%Y-%m-%d') AS expiry_date, quantity, DATE_FORMAT(created_at, '%Y-%m-%d') AS created_date FROM medical_inventories WHERE id = ? AND deleted_at IS NULL", [id],
  );
  return rows[0] ?? null;
}
export async function getStockOutOptions(today: string) {
  type Resident = RowDataPacket & { id: number; first_name: string; middle_name: string | null; last_name: string; suffix: string | null };
  const [[stock], [residents]] = await Promise.all([
    pool.query<InventoryRow[]>("SELECT id, medicine_name, DATE_FORMAT(expiry_date, '%Y-%m-%d') AS expiry_date, quantity, DATE_FORMAT(created_at, '%Y-%m-%d') AS created_date FROM medical_inventories WHERE deleted_at IS NULL AND quantity > 0 ORDER BY medicine_name, expiry_date"),
    pool.query<Resident[]>("SELECT id, first_name, middle_name, last_name, suffix FROM residents ORDER BY first_name, last_name"),
  ]);
  const items = stock.map((item) => ({ id: Number(item.id), medicine_name: item.medicine_name, expiry_date: item.expiry_date, quantity: Number(item.quantity) }));
  return { available: items.filter((item) => item.expiry_date > today), expired: items.filter((item) => item.expiry_date <= today),
    residents: residents.map((resident) => ({ id: Number(resident.id), name: residentName(resident) })) };
}
