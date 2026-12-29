import "server-only";
import type { RowDataPacket } from "mysql2";
import { pool } from "@/lib/db";
import { residentName } from "@/features/health-visits/queries";

type Resident = RowDataPacket & { id: number; first_name: string; middle_name: string | null; last_name: string; suffix: string | null };
export type HealthRecord = Resident & {
  record_id: number; resident_id: number; status: string; contact_number: string | null; philhealth_number: string | null;
  blood_type: string | null; allergies: string | null; chronic_conditions: string | null; medical_history: string | null;
  current_medications: string | null; disabilities: string | null; family_medical_history: string | null;
  emergency_contact_name: string | null; emergency_contact_number: string | null; emergency_contact_relationship: string | null; notes: string | null;
};

export async function getAvailableRecordResidents() {
  const [rows] = await pool.query<Resident[]>(
    `SELECT r.id, r.first_name, r.middle_name, r.last_name, r.suffix FROM residents r
      WHERE NOT EXISTS (SELECT 1 FROM health_records h WHERE h.resident_id = r.id)
      ORDER BY r.last_name, r.first_name`,
  );
  return rows.map((row) => ({ id: Number(row.id), name: residentName(row) }));
}

export async function getHealthRecord(id: number): Promise<HealthRecord | null> {
  const [rows] = await pool.query<HealthRecord[]>(
    `SELECT h.id AS record_id, h.resident_id, h.blood_type, h.allergies, h.chronic_conditions, h.medical_history,
            h.current_medications, h.disabilities, h.family_medical_history, h.emergency_contact_name,
            h.emergency_contact_number, h.emergency_contact_relationship, h.notes,
            r.id, r.first_name, r.middle_name, r.last_name, r.suffix, r.status, r.contact_number, r.philhealth_number
       FROM health_records h JOIN residents r ON r.id = h.resident_id WHERE h.id = ?`,
    [id],
  );
  return rows[0] ?? null;
}
