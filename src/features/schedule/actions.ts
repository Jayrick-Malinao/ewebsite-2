"use server";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { PoolConnection, ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { pool } from "@/lib/db";
import { getSession } from "@/lib/session";
import { manilaToday } from "@/lib/dates";
import { readEventValues, validateEvent, type EventState, type EventValues } from "./validation";

type StoredEvent = RowDataPacket & { id: number; title: string; event_type: string; event_date: string; start_time: string | null; end_time: string | null; location: string | null };
async function authorize() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (!["System Administrator", "Official", "Health Worker"].includes(session.role)) throw new Error("You are not authorized to manage events.");
  return session;
}
function eventTime(value: string | null): string | null {
  if (!value) return null;
  const [hour, minute] = value.split(":").map(Number);
  return `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${hour < 12 ? "AM" : "PM"}`;
}
async function notifyUsers(connection: PoolConnection, event: StoredEvent, action: "created" | "updated" | "cancelled") {
  const titles = { created: "Event Created", updated: "Event Updated", cancelled: "Event Cancelled" };
  const messages = {
    created: `A new event, ${event.title}, has been added to the schedule.`,
    updated: `The scheduled event, ${event.title}, has been updated. Please review its latest details.`,
    cancelled: `The scheduled event, ${event.title}, has been cancelled.`,
  };
  const date = new Date(`${event.event_date}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) throw new Error("Invalid event date.");
  const data = JSON.stringify({
    type: `schedule_event_${action}`, title: titles[action], message: messages[action], priority: "Important",
    event_id: event.id, event_title: event.title, event_type: event.event_type,
    event_date: new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "long", day: "numeric", year: "numeric" }).format(date),
    start_time: eventTime(event.start_time), end_time: eventTime(event.end_time), location: event.location,
  });
  const [users] = await connection.query<RowDataPacket[]>("SELECT id FROM users WHERE role IN ('System Administrator', 'Official', 'Health Worker')");
  for (const user of users) {
    await connection.execute(
      "INSERT INTO notifications (id, type, notifiable_type, notifiable_id, data, read_at, created_at, updated_at) VALUES (?, ?, ?, ?, ?, NULL, NOW(), NOW())",
      [randomUUID(), "App\\Notifications\\EventManagementNotification", "App\\Models\\User", user.id, data],
    );
  }
}
async function findLockedEvent(connection: PoolConnection, id: number): Promise<StoredEvent> {
  const [rows] = await connection.execute<StoredEvent[]>(
    "SELECT id, title, event_type, DATE_FORMAT(event_date, '%Y-%m-%d') AS event_date, start_time, end_time, location FROM events WHERE id = ? FOR UPDATE", [id],
  );
  if (!rows[0]) throw new Error("The event no longer exists.");
  return rows[0];
}
async function saveEvent(id: number | null, form: FormData): Promise<EventState> {
  const session = await authorize();
  if (form.get("confirmed") !== "yes") throw new Error("Confirm that notifications will be sent before saving the event.");
  if (id !== null && (!Number.isSafeInteger(id) || id < 1)) throw new Error("Invalid event.");
  const values: EventValues = readEventValues(form);
  const errors = validateEvent(values, manilaToday());
  if (Object.keys(errors).length) return { errors, message: "Please correct the highlighted fields." };
  const optional = (value: string) => value || null;
  const data = [values.title, values.event_type, values.event_date, optional(values.start_time), optional(values.end_time), optional(values.location), optional(values.description)];
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    let eventId = id;
    if (id === null) {
      const [result] = await connection.execute<ResultSetHeader>(
        "INSERT INTO events (title, event_type, event_date, start_time, end_time, location, description, reminder_sent, created_by, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, NOW(), NOW())", [...data, session.userId],
      );
      eventId = result.insertId;
    } else {
      await findLockedEvent(connection, id);
      await connection.execute<ResultSetHeader>(
        "UPDATE events SET reminder_sent = IF(event_date <> ?, 0, reminder_sent), title = ?, event_type = ?, event_date = ?, start_time = ?, end_time = ?, location = ?, description = ?, updated_at = NOW() WHERE id = ?",
        [values.event_date, ...data, id],
      );
    }
    if (eventId === null) throw new Error("Event creation failed.");
    const event = await findLockedEvent(connection, eventId);
    await notifyUsers(connection, event, id === null ? "created" : "updated");
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
  revalidatePath("/schedule");
  revalidatePath("/notifications");
  redirect("/schedule");
}
export async function createEvent(_previous: EventState, form: FormData): Promise<EventState> { return saveEvent(null, form); }
export async function updateEvent(id: number, _previous: EventState, form: FormData): Promise<EventState> { return saveEvent(id, form); }
export async function deleteEvent(form: FormData): Promise<void> {
  await authorize();
  if (form.get("confirmed") !== "yes") throw new Error("Event deletion and notifications must be confirmed.");
  const raw = form.get("id");
  if (typeof raw !== "string" || !/^\d+$/.test(raw) || !Number.isSafeInteger(Number(raw)) || Number(raw) < 1) throw new Error("Invalid event.");
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const event = await findLockedEvent(connection, Number(raw));
    await notifyUsers(connection, event, "cancelled");
    const [result] = await connection.execute<ResultSetHeader>("DELETE FROM events WHERE id = ?", [Number(raw)]);
    if (!result.affectedRows) throw new Error("The event no longer exists.");
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
  revalidatePath("/schedule");
  revalidatePath("/notifications");
  redirect("/schedule");
}
