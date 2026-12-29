export const SENIOR_FIELDS = ["resident_id", "senior_status", "classification", "osca_id_number", "blood_type", "medical_conditions", "maintenance_medications", "disabilities"] as const;
export type SeniorField = typeof SENIOR_FIELDS[number];
export type SeniorValues = Record<SeniorField, string>;
export type SeniorState = { errors: Partial<Record<SeniorField, string>>; message: string };
export const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", "Unknown"];
export function emptySeniorValues(): SeniorValues {
  return { resident_id: "", senior_status: "", classification: "", osca_id_number: "", blood_type: "", medical_conditions: "", maintenance_medications: "", disabilities: "" };
}
export function seniorLatestBirth(today: string): string {
  const [year, month, day] = today.split("-").map(Number);
  return new Date(Date.UTC(year - 60, month - 1, day)).toISOString().slice(0, 10);
}
export function validateSenior(values: SeniorValues): SeniorState["errors"] {
  const errors: SeniorState["errors"] = {};
  const id = Number(values.resident_id);
  if (!/^\d+$/.test(values.resident_id) || !Number.isSafeInteger(id) || id < 1) errors.resident_id = "Select a valid resident.";
  if (!["Active", "Inactive", "Deceased", "Transferred"].includes(values.senior_status)) errors.senior_status = "Select a valid status.";
  for (const field of ["classification", "osca_id_number"] as const) if ([...values[field]].length > 100) errors[field] = "This field may not exceed 100 characters.";
  if (values.blood_type && !BLOOD_TYPES.includes(values.blood_type)) errors.blood_type = "Select a valid blood type.";
  for (const field of ["medical_conditions", "maintenance_medications", "disabilities"] as const) if (new TextEncoder().encode(values[field]).length > 65535) errors[field] = "This field exceeds the database storage limit.";
  return errors;
}
