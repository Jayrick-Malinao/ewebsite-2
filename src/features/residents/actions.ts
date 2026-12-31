"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { getSession } from "@/lib/session";
import { homeForRole } from "@/lib/roles";
import { manilaToday } from "@/lib/dates";
import { pool } from "@/lib/db";
import type { ResidentField, ResidentFormState, ResidentFormValues } from "@/features/residents/types";
import {
  barangayAddress,
  normalizePhilippineMobileNumber,
  readResidentForm,
  residentFullName,
  validateResidentValues,
} from "@/features/residents/validation";

type ResidentDbRow = RowDataPacket & {
  id: number;
  household_id: number | null;
  is_household_head: number;
  relationship_to_head: string | null;
  first_name: string;
  middle_name: string | null;
  last_name: string;
  suffix: string | null;
  birth_date: string;
  gender: string;
  contact_number: string | null;
  email: string | null;
  household_address: string | null;
  civil_status: string | null;
  philhealth_number: string | null;
  status: string;
  created_at: Date | string | null;
  updated_at: Date | string | null;
};

type HouseholdDbRow = RowDataPacket & {
  id: number;
  contact_number: string | null;
  household_code: string;
};

class ResidentActionError extends Error {
  constructor(
    message: string,
    readonly field: ResidentField = "household_id",
  ) {
    super(message);
  }
}

function nullable(value: string): string | null {
  return value === "" ? null : value;
}

function toMysqlTimestamp(value: Date | string | null): string | null {
  if (value === null) return null;
  if (typeof value === "string") return value;
  return value.toISOString().slice(0, 19).replace("T", " ");
}

function residentAuditValues(row: ResidentDbRow): Record<string, unknown> {
  return {
    id: Number(row.id),
    household_id: row.household_id === null ? null : Number(row.household_id),
    is_household_head: Number(row.is_household_head),
    relationship_to_head: row.relationship_to_head,
    first_name: row.first_name,
    middle_name: row.middle_name,
    last_name: row.last_name,
    suffix: row.suffix,
    birth_date: row.birth_date,
    gender: row.gender,
    contact_number: row.contact_number,
    email: row.email,
    household_address: row.household_address,
    civil_status: row.civil_status,
    philhealth_number: row.philhealth_number,
    status: row.status,
    created_at: toMysqlTimestamp(row.created_at),
    updated_at: toMysqlTimestamp(row.updated_at),
  };
}

async function auditRequestInfo(): Promise<{ ipAddress: string | null; userAgent: string | null }> {
  const requestHeaders = await headers();
  const forwardedFor = requestHeaders.get("x-forwarded-for");
  const ipAddress = forwardedFor?.split(",")[0]?.trim() || requestHeaders.get("x-real-ip");
  return {
    ipAddress: ipAddress ? ipAddress.slice(0, 45) : null,
    userAgent: requestHeaders.get("user-agent"),
  };
}

async function logResidentAction(
  connection: import("mysql2/promise").PoolConnection,
  {
    userId,
    action,
    resident,
    oldValues,
    newValues,
    description,
    ipAddress,
    userAgent,
  }: {
    userId: number;
    action: "created" | "updated" | "deleted";
    resident: ResidentDbRow;
    oldValues: Record<string, unknown> | null;
    newValues: Record<string, unknown> | null;
    description: string;
    ipAddress: string | null;
    userAgent: string | null;
  },
): Promise<void> {
  await connection.execute(
    `INSERT INTO audit_logs
      (user_id, action, module, auditable_type, auditable_id, description,
       old_values, new_values, ip_address, user_agent, created_at, updated_at)
      VALUES (?, ?, 'Residents', ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
    [
      userId,
      action,
      "App\\Models\\Resident",
      resident.id,
      description,
      oldValues === null ? null : JSON.stringify(oldValues),
      newValues === null ? null : JSON.stringify(newValues),
      ipAddress,
      userAgent,
    ],
  );
}

function householdHeadName(values: ResidentFormValues): string {
  return [values.first_name, values.middle_name, values.last_name, values.suffix]
    .filter(Boolean)
    .join(" ");
}

async function generateHouseholdCode(connection: import("mysql2/promise").PoolConnection): Promise<string> {
  const year = new Intl.DateTimeFormat("en", {
    timeZone: "Asia/Manila",
    year: "numeric",
  }).format(new Date());

  for (let attempt = 0; attempt < 10; attempt += 1) {
    const code = `HH-${year}-${randomBytes(3).toString("hex").toUpperCase()}`;
    const [rows] = await connection.execute<RowDataPacket[]>(
      "SELECT id FROM households WHERE household_code = ? LIMIT 1",
      [code],
    );
    if (rows.length === 0) return code;
  }
  throw new Error("Unable to generate a unique household code after 10 attempts.");
}

function residentValues(values: ResidentFormValues, householdId: number, isHead: boolean) {
  return {
    household_id: householdId,
    is_household_head: isHead ? 1 : 0,
    relationship_to_head: isHead ? "Household Head" : nullable(values.relationship_to_head),
    first_name: values.first_name,
    middle_name: nullable(values.middle_name),
    last_name: values.last_name,
    suffix: nullable(values.suffix),
    birth_date: values.birth_date,
    gender: values.gender,
    contact_number: nullable(values.contact_number),
    email: nullable(values.email),
    household_address: barangayAddress(values.purok),
    civil_status: values.civil_status,
    philhealth_number: nullable(values.philhealth_number),
    status: values.status,
  };
}

async function insertResident(
  connection: import("mysql2/promise").PoolConnection,
  values: ReturnType<typeof residentValues>,
): Promise<number> {
  const [result] = await connection.execute<ResultSetHeader>(
    `INSERT INTO residents
      (household_id, is_household_head, relationship_to_head, first_name, middle_name,
       last_name, suffix, birth_date, gender, contact_number, email, household_address,
       civil_status, philhealth_number, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
    [
      values.household_id,
      values.is_household_head,
      values.relationship_to_head,
      values.first_name,
      values.middle_name,
      values.last_name,
      values.suffix,
      values.birth_date,
      values.gender,
      values.contact_number,
      values.email,
      values.household_address,
      values.civil_status,
      values.philhealth_number,
      values.status,
    ],
  );
  return Number(result.insertId);
}

async function getResidentForUpdate(
  connection: import("mysql2/promise").PoolConnection,
  id: number,
): Promise<ResidentDbRow | null> {
  const [rows] = await connection.execute<ResidentDbRow[]>(
    "SELECT * FROM residents WHERE id = ? LIMIT 1 FOR UPDATE",
    [id],
  );
  return rows[0] ?? null;
}

async function createResidentRecord(
  values: ResidentFormValues,
  userId: number,
  requestInfo: Awaited<ReturnType<typeof auditRequestInfo>>,
): Promise<void> {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    let householdId: number;
    let residentData = { ...values };

    if (values.is_household_head === "1") {
      const code = await generateHouseholdCode(connection);
      const [householdResult] = await connection.execute<ResultSetHeader>(
        `INSERT INTO households
          (household_code, household_head_name, address, contact_number, status, created_at, updated_at)
         VALUES (?, ?, ?, ?, 'Active', NOW(), NOW())`,
        [
          code,
          householdHeadName(values),
          barangayAddress(values.purok),
          values.contact_number,
        ],
      );
      householdId = Number(householdResult.insertId);
    } else {
      const [householdRows] = await connection.execute<HouseholdDbRow[]>(
        "SELECT id, household_code, contact_number FROM households WHERE id = ? LIMIT 1 FOR UPDATE",
        [Number(values.household_id)],
      );
      const household = householdRows[0];
      if (!household) {
        throw new ResidentActionError("Please select an existing household.", "household_id");
      }

      const [headRows] = await connection.execute<
        (RowDataPacket & { contact_number: string | null })[]
      >(
        `SELECT contact_number
           FROM residents
          WHERE household_id = ? AND is_household_head = 1
          LIMIT 1 FOR UPDATE`,
        [household.id],
      );
      const headContact = normalizePhilippineMobileNumber(headRows[0]?.contact_number ?? "");
      if (!headRows[0]) {
        throw new ResidentActionError("This household does not have a household head.", "household_id");
      }
      if (!/^639\d{9}$/.test(headContact)) {
        throw new ResidentActionError(
          "The household head must have a valid contact number before adding or updating members.",
          "household_id",
        );
      }
      residentData = { ...residentData, contact_number: headContact };
      householdId = Number(household.id);
    }

    const data = residentValues(residentData, householdId, values.is_household_head === "1");
    const residentId = await insertResident(connection, data);

    if (values.is_household_head === "1") {
      await connection.execute(
        `UPDATE households
            SET household_head_name = ?, address = ?, contact_number = ?, updated_at = NOW()
          WHERE id = ?`,
        [
          residentFullName(values),
          data.household_address,
          data.contact_number,
          householdId,
        ],
      );
    }

    const resident = await getResidentForUpdate(connection, residentId);
    if (!resident) throw new Error(`Created resident ${residentId} could not be loaded.`);
    await logResidentAction(connection, {
      userId,
      action: "created",
      resident,
      oldValues: null,
      newValues: residentAuditValues(resident),
      description: `Resident created: ${residentFullName(values)}.`,
      ...requestInfo,
    });

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function updateResidentRecord(
  id: number,
  values: ResidentFormValues,
  userId: number,
  requestInfo: Awaited<ReturnType<typeof auditRequestInfo>>,
): Promise<void> {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const existing = await getResidentForUpdate(connection, id);
    if (!existing) throw new ResidentActionError("The resident record no longer exists.");

    const oldValues = residentAuditValues(existing);
    const oldHouseholdId = existing.household_id;
    const isHead = values.is_household_head === "1";
    let householdId: number | null = null;
    let householdContact: string | null = null;

    if (isHead) {
      if (
        oldHouseholdId !== null &&
        values.household_id &&
        Number(values.household_id) !== Number(oldHouseholdId)
      ) {
        throw new ResidentActionError(
          "A household head cannot be moved to another household through this form.",
          "household_id",
        );
      }
      if (oldHouseholdId !== null) {
        const [households] = await connection.execute<HouseholdDbRow[]>(
          "SELECT id, household_code, contact_number FROM households WHERE id = ? LIMIT 1 FOR UPDATE",
          [oldHouseholdId],
        );
        if (households[0]) householdId = Number(households[0].id);
      }
      if (householdId === null) {
        const code = await generateHouseholdCode(connection);
        const [result] = await connection.execute<ResultSetHeader>(
          `INSERT INTO households
            (household_code, household_head_name, address, contact_number, status, created_at, updated_at)
           VALUES (?, ?, ?, ?, 'Active', NOW(), NOW())`,
          [
            code,
            householdHeadName(values),
            barangayAddress(values.purok),
            values.contact_number,
          ],
        );
        householdId = Number(result.insertId);
      }

      const [otherHeads] = await connection.execute<RowDataPacket[]>(
        `SELECT id
           FROM residents
          WHERE household_id = ? AND is_household_head = 1 AND id <> ?
          LIMIT 1 FOR UPDATE`,
        [householdId, id],
      );
      if (otherHeads.length > 0) {
        throw new ResidentActionError("This household already has a household head.", "household_id");
      }
    } else {
      householdId = Number(values.household_id);
      const [households] = await connection.execute<HouseholdDbRow[]>(
        "SELECT id, household_code, contact_number FROM households WHERE id = ? LIMIT 1 FOR UPDATE",
        [householdId],
      );
      if (!households[0]) {
        throw new ResidentActionError("Please select an existing household.", "household_id");
      }

      const [heads] = await connection.execute<
        (RowDataPacket & { id: number; contact_number: string | null })[]
      >(
        `SELECT id, contact_number
           FROM residents
          WHERE household_id = ? AND is_household_head = 1 AND id <> ?
          LIMIT 1 FOR UPDATE`,
        [householdId, id],
      );
      if (!heads[0]) {
        throw new ResidentActionError("This household does not have a household head.", "household_id");
      }
      householdContact = normalizePhilippineMobileNumber(heads[0].contact_number ?? "");
      if (!/^639\d{9}$/.test(householdContact)) {
        throw new ResidentActionError(
          "The household head must have a valid contact number before adding or updating members.",
          "household_id",
        );
      }
    }

    const residentData = {
      ...values,
      contact_number: isHead ? values.contact_number : householdContact ?? "",
    };
    const data = residentValues(residentData, householdId, isHead);
    await connection.execute(
      `UPDATE residents
          SET household_id = ?, is_household_head = ?, relationship_to_head = ?,
              first_name = ?, middle_name = ?, last_name = ?, suffix = ?, birth_date = ?,
              gender = ?, contact_number = ?, email = ?, household_address = ?,
              civil_status = ?, philhealth_number = ?, status = ?, updated_at = NOW()
        WHERE id = ?`,
      [
        data.household_id,
        data.is_household_head,
        data.relationship_to_head,
        data.first_name,
        data.middle_name,
        data.last_name,
        data.suffix,
        data.birth_date,
        data.gender,
        data.contact_number,
        data.email,
        data.household_address,
        data.civil_status,
        data.philhealth_number,
        data.status,
        id,
      ],
    );

    if (isHead) {
      await connection.execute(
        `UPDATE households
            SET household_head_name = ?, address = ?, contact_number = ?, updated_at = NOW()
          WHERE id = ?`,
        [residentFullName(values), data.household_address, data.contact_number, householdId],
      );
      await connection.execute(
        `UPDATE residents
            SET contact_number = ?, updated_at = NOW()
          WHERE household_id = ? AND id <> ?`,
        [data.contact_number, householdId, id],
      );
    }

    if (oldHouseholdId !== null && Number(oldHouseholdId) !== householdId) {
      const [oldHeadRows] = await connection.execute<RowDataPacket[]>(
        "SELECT id FROM residents WHERE household_id = ? AND is_household_head = 1 LIMIT 1",
        [oldHouseholdId],
      );
      if (oldHeadRows.length === 0) {
        await connection.execute(
          "UPDATE households SET household_head_name = NULL, updated_at = NOW() WHERE id = ?",
          [oldHouseholdId],
        );
      }
    }

    const updated = await getResidentForUpdate(connection, id);
    if (!updated) throw new Error(`Updated resident ${id} could not be loaded.`);
    await logResidentAction(connection, {
      userId,
      action: "updated",
      resident: updated,
      oldValues,
      newValues: residentAuditValues(updated),
      description: `Resident updated: ${residentFullName(values)}.`,
      ...requestInfo,
    });

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function requireResidentSession() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (
    session.role !== "System Administrator" &&
    session.role !== "Official" &&
    session.role !== "Health Worker"
  ) {
    redirect(homeForRole(session.role));
  }
  return session;
}

function actionState(
  values: ResidentFormValues,
  errors: Partial<Record<ResidentField, string>> = {},
  message = "",
): ResidentFormState {
  return { values, errors, message };
}

function fieldError(error: unknown): Partial<Record<ResidentField, string>> | null {
  if (error instanceof ResidentActionError) return { [error.field]: error.message };
  return null;
}

export async function createResident(
  _previousState: ResidentFormState,
  formData: FormData,
): Promise<ResidentFormState> {
  const session = await requireResidentSession();
  const values = readResidentForm(formData);
  const validation = validateResidentValues(values, "create", manilaToday());
  if (Object.keys(validation.errors).length > 0) {
    return actionState(values, validation.errors);
  }

  try {
    await createResidentRecord(validation.normalized, session.userId, await auditRequestInfo());
  } catch (error) {
    const errors = fieldError(error);
    if (errors) return actionState(values, errors);
    throw error;
  }

  revalidatePath("/residents");
  redirect("/residents?success=created");
}

export async function updateResident(
  id: number,
  _previousState: ResidentFormState,
  formData: FormData,
): Promise<ResidentFormState> {
  const session = await requireResidentSession();
  const values = readResidentForm(formData);
  const validation = validateResidentValues(values, "edit", manilaToday());
  if (Object.keys(validation.errors).length > 0) {
    return actionState(values, validation.errors);
  }

  try {
    await updateResidentRecord(id, validation.normalized, session.userId, await auditRequestInfo());
  } catch (error) {
    const errors = fieldError(error);
    if (errors) return actionState(values, errors);
    throw error;
  }

  revalidatePath("/residents");
  revalidatePath(`/residents/${id}`);
  redirect("/residents?success=updated");
}

export async function deleteResident(id: number, formData: FormData): Promise<void> {
  void formData;
  const session = await requireResidentSession();
  const requestInfo = await auditRequestInfo();
  const [rows] = await pool.query<ResidentDbRow[]>(
    "SELECT * FROM residents WHERE id = ? LIMIT 1",
    [id],
  );
  const resident = rows[0];
  if (!resident) redirect("/residents?error=not-found");

  if (resident.is_household_head && resident.household_id !== null) {
    const [memberRows] = await pool.query<RowDataPacket[]>(
      "SELECT id FROM residents WHERE household_id = ? AND id <> ? LIMIT 1",
      [resident.household_id, id],
    );
    if (memberRows.length > 0) redirect("/residents?error=head-has-members");
  }

  const oldValues = residentAuditValues(resident);
  const residentName = residentFullName({
    first_name: resident.first_name,
    middle_name: resident.middle_name ?? "",
    last_name: resident.last_name,
    suffix: resident.suffix ?? "",
  });
  const householdId = resident.household_id;
  const wasHead = Boolean(resident.is_household_head);

  await pool.execute("DELETE FROM residents WHERE id = ?", [id]);

  if (wasHead && householdId !== null) {
    const [remainingRows] = await pool.query<RowDataPacket[]>(
      "SELECT id FROM residents WHERE household_id = ? LIMIT 1",
      [householdId],
    );
    if (remainingRows.length === 0) {
      await pool.execute("DELETE FROM households WHERE id = ?", [householdId]);
    }
  }

  const connection = await pool.getConnection();
  try {
    await logResidentAction(connection, {
      userId: session.userId,
      action: "deleted",
      resident,
      oldValues,
      newValues: null,
      description: `Resident deleted: ${residentName}.`,
      ...requestInfo,
    });
  } finally {
    connection.release();
  }

  revalidatePath("/residents");
  redirect("/residents?success=deleted");
}
