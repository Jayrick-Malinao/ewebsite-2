import { jwtVerify } from "jose";
import type { RowDataPacket } from "mysql2";
import { pool } from "@/lib/db";
import { isActive } from "@/lib/auth";
import type { SessionPayload } from "@/lib/session";

const secret = new TextEncoder().encode(process.env.SESSION_SECRET);

export async function resolveSession(token: string): Promise<SessionPayload | null> {
  let userId: number;
  try {
    const { payload } = await jwtVerify(token, secret);
    if (typeof payload.userId !== "number" || !Number.isSafeInteger(payload.userId) || payload.userId < 1) return null;
    userId = payload.userId;
  } catch {
    return null;
  }
  const [rows] = await pool.query<(RowDataPacket & { id: number; name: string; email: string; role: string; status: string | null })[]>(
    "SELECT id, name, email, role, status FROM users WHERE id = ? LIMIT 1",
    [userId],
  );
  const user = rows[0];
  if (!user || !isActive(user.status) || !["System Administrator", "Official", "Health Worker"].includes(user.role)) return null;
  return { userId: Number(user.id), name: user.name, email: user.email, role: user.role };
}
