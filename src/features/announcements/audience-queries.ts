import "server-only";
import type { RowDataPacket } from "mysql2";
import { pool } from "@/lib/db";
import type { AudienceResident } from "./audience";

export async function activeAudienceResidents(): Promise<AudienceResident[]> {
  const [rows] = await pool.query<(RowDataPacket & AudienceResident)[]>(
    `SELECT r.id, r.household_id, h.household_code, r.is_household_head, r.first_name, r.middle_name,
            r.last_name, r.suffix, DATE_FORMAT(r.birth_date, '%Y-%m-%d') AS birth_date, r.contact_number,
            EXISTS(SELECT 1 FROM senior_citizens s WHERE s.resident_id = r.id AND s.senior_status = 'Active') AS senior,
            EXISTS(SELECT 1 FROM maternal_cares m WHERE m.resident_id = r.id) AS maternal,
            EXISTS(SELECT 1 FROM immunizations i WHERE i.resident_id = r.id) AS immunized
       FROM residents r LEFT JOIN households h ON h.id = r.household_id WHERE r.status = 'Active' ORDER BY r.id`,
  );
  return rows;
}
