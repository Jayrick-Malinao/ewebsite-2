"use server";

import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { pool } from "@/lib/db";
import { homeForRole } from "@/lib/roles";
import { getSession } from "@/lib/session";
import { USER_MORPH_TYPE } from "./queries";

async function authenticatedUserId(): Promise<number> {
  const session = await getSession();
  if (!session) redirect("/login");
  if (!["System Administrator", "Official", "Health Worker"].includes(session.role)) {
    redirect(homeForRole(session.role));
  }
  return session.userId;
}

function returnPath(formData: FormData): string {
  const returnTo = formData.get("return_to");
  if (returnTo !== null) {
    if (typeof returnTo !== "string" || !/^\/(?!\/)[a-zA-Z0-9/_-]*(?:\?[a-zA-Z0-9%&=+_.~*-]*)?$/.test(returnTo)) {
      throw new Error("Invalid notification return path.");
    }
    return returnTo;
  }
  const input = formData.get("page");
  const page = typeof input === "string" && /^\d+$/.test(input) ? Number(input) : 1;
  return Number.isSafeInteger(page) && page > 1 && page <= Math.floor(Number.MAX_SAFE_INTEGER / 15)
    ? `/notifications?page=${page}`
    : "/notifications";
}

export async function markNotificationRead(formData: FormData): Promise<void> {
  const userId = await authenticatedUserId();
  const destination = returnPath(formData);
  const id = formData.get("id");
  if (typeof id !== "string" || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id)) {
    throw new Error("Invalid notification identifier.");
  }
  const [result] = await pool.execute<ResultSetHeader>(
    `UPDATE notifications SET read_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND notifiable_type = ? AND notifiable_id = ? AND read_at IS NULL`,
    [id, USER_MORPH_TYPE, userId],
  );
  if (result.affectedRows === 0) {
    const [existing] = await pool.query<RowDataPacket[]>(
      "SELECT id FROM notifications WHERE id = ? AND notifiable_type = ? AND notifiable_id = ?",
      [id, USER_MORPH_TYPE, userId],
    );
    if (!existing.length) throw new Error("Notification not found.");
  }
  revalidatePath("/notifications");
  redirect(destination);
}

export async function markAllNotificationsRead(formData: FormData): Promise<void> {
  const userId = await authenticatedUserId();
  const destination = returnPath(formData);
  await pool.execute(
    `UPDATE notifications SET read_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
      WHERE notifiable_type = ? AND notifiable_id = ? AND read_at IS NULL`,
    [USER_MORPH_TYPE, userId],
  );
  revalidatePath("/notifications");
  redirect(destination);
}
