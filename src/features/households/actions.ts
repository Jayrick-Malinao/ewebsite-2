"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { PoolConnection, ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { pool } from "@/lib/db";
import { getSession } from "@/lib/session";
import { manilaToday } from "@/lib/dates";
import { barangayAddress, normalizePhilippineMobileNumber } from "@/features/residents/validation";
import { clearHouseholdsNotice, setHouseholdsNotice } from "./notice";
import {
  emptyHouseholdErrors, emptyPerson, hasHouseholdErrors, headFullName, PERSON_FIELDS,
  validateHousehold, type HeadPerson, type HouseholdPerson, type HouseholdState, type HouseholdValues,
} from "./validation";

const FORM_ERROR = "Please review and correct the form errors.";
const NOT_FOUND = "HOUSEHOLD_NOT_FOUND";
const REMOVAL_BLOCKED = "FAMILY_MEMBER_HAS_INVENTORY";

function readText(form: FormData, name: string): string {
  const value = form.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function readPerson(form: FormData, prefix: string): HouseholdPerson {
  const person = emptyPerson();
  for (const field of PERSON_FIELDS) person[field] = readText(form, `${prefix}.${field}`);
  person.id = readText(form, `${prefix}.id`);
  return person;
}

function readValues(form: FormData): HouseholdValues {
  const rawCount = form.get("member_count");
  if (typeof rawCount !== "string" || !/^\d+$/.test(rawCount)) throw new Error("Invalid family member count.");
  const count = Number(rawCount);
  if (!Number.isSafeInteger(count) || count > 1000) throw new Error("Invalid family member count.");

  const head: HeadPerson = { ...readPerson(form, "head"), contact_number: readText(form, "head.contact_number") };
  return {
    purok: readText(form, "purok"),
    status: readText(form, "status"),
    head,
    members: Array.from({ length: count }, (_, index) => readPerson(form, `members.${index}`)),
  };
}

function parseId(raw: string): number {
  if (!/^\d+$/.test(raw)) throw new Error("Invalid household.");
  const id = Number(raw);
  if (!Number.isSafeInteger(id) || id < 1) throw new Error("Invalid household.");
  return id;
}

async function authorize() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (!["System Administrator", "Official", "Health Worker"].includes(session.role)) {
    throw new Error("You are not authorized to manage households.");
  }
}

async function generateHouseholdCode(connection: PoolConnection): Promise<string> {
  const [last] = await connection.query<RowDataPacket[]>("SELECT id FROM households ORDER BY id DESC LIMIT 1 FOR UPDATE");
  let number = last.length ? Number(last[0].id) + 1 : 1;
  for (;;) {
    if (!Number.isSafeInteger(number)) throw new Error("Unable to generate a household code.");
    const code = `HH-${String(number++).padStart(6, "0")}`;
    const [existing] = await connection.execute<RowDataPacket[]>("SELECT id FROM households WHERE household_code = ? LIMIT 1", [code]);
    if (!existing.length) return code;
  }
}

async function insertPerson(
  connection: PoolConnection,
  householdId: number,
  person: HouseholdPerson,
  head: boolean,
  phone: string,
  address: string,
) {
  const nullable = (value: string) => value || null;
  await connection.execute(
    `INSERT INTO residents (household_id, is_household_head, relationship_to_head, first_name, middle_name, last_name, suffix,
       birth_date, gender, contact_number, email, household_address, civil_status, philhealth_number, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
    [
      householdId, head ? 1 : 0, head ? null : person.relationship_to_head, person.first_name, nullable(person.middle_name),
      person.last_name, nullable(person.suffix), person.birth_date, person.gender, phone, nullable(person.email), address,
      person.civil_status, nullable(person.philhealth_number), head ? "Active" : person.status,
    ],
  );
}

async function updateResident(
  connection: PoolConnection,
  residentId: number,
  householdId: number,
  person: HouseholdPerson,
  head: boolean,
  phone: string,
  address: string,
) {
  const nullable = (value: string) => value || null;
  const [result] = await connection.execute<ResultSetHeader>(
    `UPDATE residents SET first_name = ?, middle_name = ?, last_name = ?, suffix = ?, birth_date = ?, gender = ?,
       contact_number = ?, email = ?, household_address = ?, civil_status = ?, philhealth_number = ?,
       ${head ? "" : "relationship_to_head = ?, status = ?,"} updated_at = NOW()
     WHERE id = ? AND household_id = ?`,
    [
      person.first_name, nullable(person.middle_name), person.last_name, nullable(person.suffix), person.birth_date,
      person.gender, phone, nullable(person.email), address, person.civil_status, nullable(person.philhealth_number),
      ...(head ? [] : [person.relationship_to_head, person.status]),
      residentId, householdId,
    ],
  );
  if (result.affectedRows === 0) throw new Error("One of the selected family members does not belong to this household.");
}

export async function createHousehold(_previous: HouseholdState, form: FormData): Promise<HouseholdState> {
  await authorize();
  const values = readValues(form);
  const errors = validateHousehold(values, manilaToday());
  if (hasHouseholdErrors(errors)) return { errors, message: FORM_ERROR };

  const phone = normalizePhilippineMobileNumber(values.head.contact_number);
  const address = barangayAddress(values.purok);
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const code = await generateHouseholdCode(connection);
    const [result] = await connection.execute<ResultSetHeader>(
      "INSERT INTO households (household_code, household_head_name, address, contact_number, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, NOW(), NOW())",
      [code, headFullName(values.head), address, phone, values.status],
    );
    await insertPerson(connection, result.insertId, values.head, true, phone, address);
    for (const member of values.members) {
      await insertPerson(connection, result.insertId, member, false, phone, barangayAddress(member.purok));
    }
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    if (error instanceof Error && "code" in error && error.code === "ER_DUP_ENTRY") {
      return { errors: emptyHouseholdErrors(), message: "Another household was registered at the same time. Please submit again." };
    }
    throw error;
  } finally {
    connection.release();
  }

  await setHouseholdsNotice({ tone: "success", message: "Household and family members registered successfully." });
  revalidatePath("/households");
  revalidatePath("/residents");
  redirect("/households");
}

export async function updateHousehold(id: number, _previous: HouseholdState, form: FormData): Promise<HouseholdState> {
  await authorize();
  const values = readValues(form);
  const errors = validateHousehold(values, manilaToday());
  if (hasHouseholdErrors(errors)) return { errors, message: FORM_ERROR };

  const keptIds = values.members.filter((member) => member.id).map((member) => {
    if (!/^\d+$/.test(member.id)) throw new Error("Invalid family member.");
    return Number(member.id);
  });
  const phone = normalizePhilippineMobileNumber(values.head.contact_number);
  const address = barangayAddress(values.purok);

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [household] = await connection.execute<RowDataPacket[]>("SELECT id FROM households WHERE id = ? FOR UPDATE", [id]);
    if (!household.length) throw new Error(NOT_FOUND);

    const [headRows] = await connection.execute<RowDataPacket[]>(
      "SELECT id FROM residents WHERE household_id = ? AND is_household_head = 1 LIMIT 1 FOR UPDATE",
      [id],
    );
    if (!headRows.length) throw new Error("Household head record could not be found.");
    const headId = Number(headRows[0].id);

    await connection.execute(
      "UPDATE households SET household_head_name = ?, address = ?, contact_number = ?, status = ?, updated_at = NOW() WHERE id = ?",
      [headFullName(values.head), address, phone, values.status, id],
    );
    await updateResident(connection, headId, id, values.head, true, phone, address);

    // Family members left off the form are removed, as in Laravel.
    const [current] = await connection.execute<RowDataPacket[]>(
      "SELECT id FROM residents WHERE household_id = ? AND is_household_head = 0", [id],
    );
    const removed = current.map((row) => Number(row.id)).filter((residentId) => !keptIds.includes(residentId));
    if (removed.length) {
      const [inventory] = await connection.query<RowDataPacket[]>(
        "SELECT 1 FROM medical_inventory_transactions WHERE resident_id IN (?) LIMIT 1",
        [removed],
      );
      if (inventory.length) throw new Error(REMOVAL_BLOCKED);
      await connection.query("DELETE FROM residents WHERE household_id = ? AND is_household_head = 0 AND id IN (?)", [id, removed]);
    }

    for (const member of values.members) {
      const memberAddress = barangayAddress(member.purok);
      if (member.id) {
        await updateResident(connection, Number(member.id), id, member, false, phone, memberAddress);
      } else {
        await insertPerson(connection, id, member, false, phone, memberAddress);
      }
    }

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    if (error instanceof Error && error.message === REMOVAL_BLOCKED) {
      return {
        errors: emptyHouseholdErrors(),
        message: "A family member you removed has medical inventory records and cannot be removed from the household.",
      };
    }
    if (error instanceof Error && error.message === NOT_FOUND) {
      await setHouseholdsNotice({ tone: "error", message: "The household record no longer exists." });
      redirect("/households");
    }
    throw error;
  } finally {
    connection.release();
  }

  await setHouseholdsNotice({ tone: "success", message: "Household and family members updated successfully." });
  revalidatePath("/households");
  revalidatePath(`/households/${id}`);
  redirect(`/households/${id}`);
}

export async function deleteHousehold(form: FormData): Promise<void> {
  await authorize();
  const id = parseId(readText(form, "id"));

  let outcome: "deleted" | "sms" | "inventory" | "missing";
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [household] = await connection.execute<RowDataPacket[]>("SELECT id FROM households WHERE id = ? FOR UPDATE", [id]);
    if (!household.length) {
      outcome = "missing";
      await connection.rollback();
    } else {
      const [sms] = await connection.execute<RowDataPacket[]>(
        `SELECT 1 FROM announcement_sms_deliveries
          WHERE (household_id IS NULL OR household_id <> ?)
            AND (household_head_resident_id IN (SELECT id FROM residents WHERE household_id = ?)
                 OR resident_id IN (SELECT id FROM residents WHERE household_id = ?))
          LIMIT 1`,
        [id, id, id],
      );
      const [inventory] = await connection.execute<RowDataPacket[]>(
        "SELECT 1 FROM medical_inventory_transactions WHERE resident_id IN (SELECT id FROM residents WHERE household_id = ?) LIMIT 1",
        [id],
      );
      if (sms.length) {
        outcome = "sms";
        await connection.rollback();
      } else if (inventory.length) {
        outcome = "inventory";
        await connection.rollback();
      } else {
        await connection.execute("DELETE FROM announcement_sms_deliveries WHERE household_id = ?", [id]);
        await connection.execute("DELETE FROM residents WHERE household_id = ?", [id]);
        await connection.execute("DELETE FROM households WHERE id = ?", [id]);
        await connection.commit();
        outcome = "deleted";
      }
    }
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }

  if (outcome === "deleted") {
    await setHouseholdsNotice({ tone: "delete", message: "Household deleted successfully." });
  } else if (outcome === "sms") {
    await setHouseholdsNotice({
      tone: "error",
      message: "This household cannot be deleted because one of its residents is referenced by an SMS delivery for another household.",
    });
  } else if (outcome === "inventory") {
    await setHouseholdsNotice({
      tone: "error",
      message: "This household cannot be deleted because one of its residents has medical inventory records.",
    });
  } else {
    await setHouseholdsNotice({ tone: "error", message: "The household record no longer exists." });
  }
  revalidatePath("/households");
  redirect("/households");
}

export async function dismissHouseholdsNotice(): Promise<void> {
  await clearHouseholdsNotice();
}
