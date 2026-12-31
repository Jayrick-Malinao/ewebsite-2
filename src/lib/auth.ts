import bcrypt from "bcryptjs";
import type { RowDataPacket } from "mysql2";
import { pool } from "./db";

export type DbUser = {
  id: number;
  name: string;
  email: string;
  password: string;
  role: string | null;
  status: string | null;
};

export async function findUserByEmail(email: string): Promise<DbUser | null> {
  const [rows] = await pool.query<(DbUser & RowDataPacket)[]>(
    "SELECT id, name, email, password, role, status FROM users WHERE email = ? LIMIT 1",
    [email]
  );
  return rows[0] ?? null;
}

export async function verifyPassword(plain: string, hash: string) {
  // Laravel uses the $2y$ bcrypt prefix; $2a$ is the same algorithm
  const normalized = hash.replace(/^\$2y\$/, "$2a$");
  return bcrypt.compare(plain, normalized);
}

export function isActive(status: string | null) {
  if (!status) return true;
  return status.trim().toLowerCase() === "active";
}