import { normalizePhilippineMobileNumber } from "@/features/residents/validation";

export const RECORD_TEXT_FIELDS = ["allergies", "chronic_conditions", "medical_history", "current_medications", "disabilities", "family_medical_history", "notes"] as const;
export const RECORD_NAME_FIELDS = ["emergency_contact_first_name", "emergency_contact_middle_name", "emergency_contact_last_name"] as const;
export const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;
export const RECORD_FIELDS = ["resident_id", "blood_type", ...RECORD_TEXT_FIELDS, ...RECORD_NAME_FIELDS, "emergency_contact_number", "emergency_contact_relationship"] as const;
export type RecordField = typeof RECORD_FIELDS[number];
export type RecordValues = Record<RecordField, string>;
export type RecordState = { errors: Partial<Record<RecordField, string>>; message: string };

export function emptyRecordValues(): RecordValues {
  return {
    resident_id: "", blood_type: "", allergies: "", chronic_conditions: "", medical_history: "",
    current_medications: "", disabilities: "", family_medical_history: "", notes: "",
    emergency_contact_first_name: "", emergency_contact_middle_name: "", emergency_contact_last_name: "",
    emergency_contact_number: "", emergency_contact_relationship: "",
  };
}

export function readRecordValues(form: FormData): RecordValues {
  const values = emptyRecordValues();
  for (const field of RECORD_FIELDS) {
    const value = form.get(field);
    values[field] = typeof value === "string" ? value.trim() : "";
  }
  return values;
}

export function validateRecord(values: RecordValues, mode: "create" | "edit"): RecordState["errors"] {
  const errors: RecordState["errors"] = {};
  const normalized = normalizedRecordValues(values);
  const id = Number(values.resident_id);
  if (!/^\d+$/.test(values.resident_id) || !Number.isSafeInteger(id) || id < 1) errors.resident_id = "Select a valid resident.";
  if (values.blood_type && !BLOOD_TYPES.some((type) => type === values.blood_type)) errors.blood_type = "Select a valid blood type.";
  for (const field of RECORD_TEXT_FIELDS) if ([...normalized[field]].length > 5000) errors[field] = "This field may not be greater than 5000 characters.";
  for (const field of RECORD_NAME_FIELDS) {
    const value = normalized[field];
    if ([...value].length > 100) errors[field] = "This field may not be greater than 100 characters.";
    else if (value && !(mode === "create" ? /^[\p{L}]+(?:[ -][\p{L}]+)*$/u : /^[\p{L}]+(?:[ '’\-][\p{L}]+)*$/u).test(value)) {
      errors[field] = mode === "create" ? "Use letters, spaces, and hyphens only." : "Use letters, spaces, hyphens, and apostrophes only.";
    }
  }
  const number = values.emergency_contact_number;
  if (number && (!/^639\d{9}$/.test(normalizePhilippineMobileNumber(number)) || (mode === "create" && !/^09\d{2}-?\d{4}-?\d{3}$/.test(number)))) {
    errors.emergency_contact_number = "Enter an 11-digit mobile number starting with 09.";
  }
  if ([...values.emergency_contact_relationship].length > 100) errors.emergency_contact_relationship = "This field may not be greater than 100 characters.";
  return errors;
}

export function normalizedRecordValues(values: RecordValues): RecordValues {
  const normalized = { ...values };
  for (const field of [...RECORD_TEXT_FIELDS, ...RECORD_NAME_FIELDS]) {
    const characters = [...normalized[field]];
    if (characters.length) normalized[field] = characters[0].toUpperCase() + characters.slice(1).join("");
  }
  if (normalized.emergency_contact_number) normalized.emergency_contact_number = normalizePhilippineMobileNumber(normalized.emergency_contact_number);
  return normalized;
}
