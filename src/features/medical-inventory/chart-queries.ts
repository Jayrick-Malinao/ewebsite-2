import "server-only";

import type { RowDataPacket } from "mysql2";
import { pool } from "@/lib/db";

export type StockFlow = {
  series: { month: string; received: number; released: number }[];
  methods: { method: string; units: number }[];
};

function lastTwelveMonths(today: string): string[] {
  const [year, month] = today.slice(0, 7).split("-").map(Number);
  return Array.from({ length: 12 }, (_, index) => {
    const date = new Date(Date.UTC(year, month - 1 - (11 - index), 1));
    return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
  });
}

export async function getInventoryStockFlow(today: string): Promise<StockFlow> {
  const months = lastTwelveMonths(today);
  const start = `${months[0]}-01`;

  const [receivedRows] = await pool.query<RowDataPacket[]>(
    `SELECT DATE_FORMAT(mi.created_at, '%Y-%m') AS month,
            SUM(mi.quantity + COALESCE(t.released, 0)) AS units
       FROM medical_inventories mi
       LEFT JOIN (
         SELECT medical_inventory_id, SUM(quantity) AS released
           FROM medical_inventory_transactions
          GROUP BY medical_inventory_id
       ) t ON t.medical_inventory_id = mi.id
      WHERE mi.deleted_at IS NULL AND mi.created_at >= ?
      GROUP BY month`,
    [start],
  );

  const [releasedRows] = await pool.query<RowDataPacket[]>(
    `SELECT DATE_FORMAT(released_at, '%Y-%m') AS month, SUM(quantity) AS units
       FROM medical_inventory_transactions
      WHERE released_at >= ?
      GROUP BY month`,
    [start],
  );

  const [methodRows] = await pool.query<RowDataPacket[]>(
    `SELECT method, SUM(quantity) AS units
       FROM medical_inventory_transactions
      WHERE released_at >= ?
      GROUP BY method
      ORDER BY units DESC
      LIMIT 6`,
    [start],
  );

  const received = new Map(receivedRows.map((row) => [String(row.month), Number(row.units)]));
  const released = new Map(releasedRows.map((row) => [String(row.month), Number(row.units)]));

  return {
    series: months.map((month) => ({
      month,
      received: received.get(month) ?? 0,
      released: released.get(month) ?? 0,
    })),
    methods: methodRows.map((row) => ({
      method: String(row.method || "Not specified"),
      units: Number(row.units),
    })),
  };
}
