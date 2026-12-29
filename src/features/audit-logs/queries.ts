import "server-only";
import type { RowDataPacket } from "mysql2";
import { pool } from "@/lib/db";
import type { AuditFilters } from "./validation";

type Count = RowDataPacket & { total: number };
type Option = RowDataPacket & { value: string };
type AuditRow = RowDataPacket & { id: number; action: string; module: string | null; description: string | null; ip_address: string | null; created_at: string | null; name: string | null; email: string | null };
export async function getAuditLogs(filters: AuditFilters, page: number) {
  const clauses: string[] = [];
  const params: (string | number)[] = [];
  if (filters.search) {
    clauses.push("(a.description LIKE ? OR a.module LIKE ? OR a.action LIKE ? OR a.ip_address LIKE ? OR u.name LIKE ? OR u.email LIKE ?)");
    params.push(...Array(6).fill(`%${filters.search}%`));
  }
  if (filters.action) { clauses.push("a.action = ?"); params.push(filters.action); }
  if (filters.module) { clauses.push("a.module = ?"); params.push(filters.module); }
  if (filters.date_from) { clauses.push("DATE(a.created_at) >= ?"); params.push(filters.date_from); }
  if (filters.date_to) { clauses.push("DATE(a.created_at) <= ?"); params.push(filters.date_to); }
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const from = `FROM audit_logs a LEFT JOIN users u ON u.id = a.user_id ${where}`;
  const [[counts], [rows], [actions], [modules]] = await Promise.all([
    pool.query<Count[]>(`SELECT COUNT(*) AS total ${from}`, params),
    pool.query<AuditRow[]>(`SELECT a.id, a.action, a.module, a.description, a.ip_address, DATE_FORMAT(a.created_at, '%Y-%m-%d %H:%i:%s') AS created_at, u.name, u.email ${from} ORDER BY a.created_at DESC LIMIT ? OFFSET ?`, [...params, 5, (page - 1) * 5]),
    pool.query<Option[]>("SELECT DISTINCT action AS value FROM audit_logs WHERE action IS NOT NULL ORDER BY action"),
    pool.query<Option[]>("SELECT DISTINCT module AS value FROM audit_logs WHERE module IS NOT NULL ORDER BY module"),
  ]);
  if (!counts[0]) throw new Error("Audit log count query returned no result.");
  return { total: Number(counts[0].total), rows, actions: actions.map((item) => item.value), modules: modules.map((item) => item.value) };
}
