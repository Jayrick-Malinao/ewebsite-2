"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "@/lib/db";
import { getSession } from "@/lib/session";
import { manilaToday } from "@/lib/dates";
import { validateInventory, validateStock, type InventoryState, type InventoryValues, type StockState, type StockValues } from "./validation";

async function authorize() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "System Administrator" && session.role !== "Health Worker") throw new Error("You are not authorized to manage medical inventory.");
  return session;
}
function read(form: FormData, key: string): string {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
}
async function saveInventory(id: number | null, form: FormData): Promise<InventoryState> {
  await authorize();
  if (id !== null && (!Number.isSafeInteger(id) || id < 1)) throw new Error("Invalid inventory item.");
  const values: InventoryValues = { medicine_name: read(form, "medicine_name"), expiry_date: read(form, "expiry_date"), quantity: read(form, "quantity") };
  const errors = validateInventory(values, id === null ? "create" : "edit", manilaToday());
  if (Object.keys(errors).length) return { errors, message: "Please correct the highlighted fields." };
  if (id === null) {
    await pool.execute<ResultSetHeader>(
      "INSERT INTO medical_inventories (medicine_name, expiry_date, quantity, alert_1_month_sent, alert_15_days_sent, alert_7_days_sent, alert_expiry_sent, created_at, updated_at) VALUES (?, ?, ?, 0, 0, 0, 0, NOW(), NOW())",
      [values.medicine_name, values.expiry_date, Number(values.quantity)],
    );
  } else {
    const [result] = await pool.execute<ResultSetHeader>(
      "UPDATE medical_inventories SET medicine_name = ?, expiry_date = ?, quantity = ?, updated_at = NOW() WHERE id = ? AND deleted_at IS NULL",
      [values.medicine_name, values.expiry_date, Number(values.quantity), id],
    );
    if (!result.affectedRows) throw new Error("The inventory item no longer exists.");
  }
  revalidatePath("/medical-inventories");
  redirect("/medical-inventories");
}
export async function createInventory(_previous: InventoryState, form: FormData): Promise<InventoryState> { return saveInventory(null, form); }
export async function updateInventory(id: number, _previous: InventoryState, form: FormData): Promise<InventoryState> { return saveInventory(id, form); }
export async function releaseStock(_previous: StockState, form: FormData): Promise<StockState> {
  const session = await authorize();
  const values: StockValues = { medical_inventory_id: read(form, "medical_inventory_id"), resident_id: read(form, "resident_id"), purpose: read(form, "purpose"), quantity: read(form, "quantity"), confirmation: read(form, "confirmation") };
  const errors = validateStock(values);
  if (Object.keys(errors).length) return { errors, message: "Please correct the highlighted fields." };
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [items] = await connection.execute<RowDataPacket[]>(
      "SELECT quantity, DATE_FORMAT(expiry_date, '%Y-%m-%d') AS expiry_date FROM medical_inventories WHERE id = ? AND deleted_at IS NULL FOR UPDATE", [Number(values.medical_inventory_id)],
    );
    if (!items[0]) { await connection.rollback(); return { errors: { medical_inventory_id: "The selected medicine is no longer available." }, message: "Please correct the highlighted fields." }; }
    if (items[0].expiry_date <= manilaToday()) { await connection.rollback(); return { errors: { medical_inventory_id: "Expired medicine cannot be released." }, message: "Please correct the highlighted fields." }; }
    if (Number(values.quantity) > Number(items[0].quantity)) { await connection.rollback(); return { errors: { quantity: `Only ${items[0].quantity} units are currently available.` }, message: "Please correct the highlighted fields." }; }
    const [residents] = await connection.execute<RowDataPacket[]>("SELECT id FROM residents WHERE id = ?", [Number(values.resident_id)]);
    if (!residents.length) { await connection.rollback(); return { errors: { resident_id: "The selected resident no longer exists." }, message: "Please correct the highlighted fields." }; }
    const timestamp = new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString().slice(0, 19).replace("T", " ");
    await connection.execute("UPDATE medical_inventories SET quantity = quantity - ?, updated_at = NOW() WHERE id = ?", [Number(values.quantity), Number(values.medical_inventory_id)]);
    await connection.execute(
      "INSERT INTO medical_inventory_transactions (medical_inventory_id, resident_id, released_by_id, method, purpose, quantity, released_at, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())",
      [Number(values.medical_inventory_id), Number(values.resident_id), session.userId, "Handed directly to resident", values.purpose, Number(values.quantity), timestamp],
    );
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally { connection.release(); }
  revalidatePath("/medical-inventories");
  redirect("/medical-inventories");
}
export async function deleteInventory(_previous: { message: string }, form: FormData): Promise<{ message: string }> {
  await authorize();
  if (read(form, "confirmed") !== "yes") throw new Error("Inventory deletion must be confirmed.");
  const raw = read(form, "id");
  const id = Number(raw);
  if (!/^\d+$/.test(raw) || !Number.isSafeInteger(id) || id < 1) throw new Error("Invalid inventory item.");
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [items] = await connection.execute<RowDataPacket[]>("SELECT DATE_FORMAT(expiry_date, '%Y-%m-%d') AS expiry_date FROM medical_inventories WHERE id = ? AND deleted_at IS NULL FOR UPDATE", [id]);
    if (!items[0]) throw new Error("The inventory item no longer exists.");
    const [transactions] = await connection.execute<RowDataPacket[]>("SELECT id FROM medical_inventory_transactions WHERE medical_inventory_id = ? LIMIT 1", [id]);
    if (transactions.length && items[0].expiry_date > manilaToday()) {
      await connection.rollback();
      return { message: "This item cannot be deleted because it has stock-out history. Update it instead to preserve its history." };
    }
    if (transactions.length) await connection.execute("UPDATE medical_inventories SET deleted_at = NOW(), updated_at = NOW() WHERE id = ?", [id]);
    else await connection.execute("DELETE FROM medical_inventories WHERE id = ?", [id]);
    await connection.commit();
  } catch (error) { await connection.rollback(); throw error; }
  finally { connection.release(); }
  revalidatePath("/medical-inventories");
  redirect("/medical-inventories");
}
