export const MATERNAL_FIELDS = ["resident_id", "pregnancy_status", "last_menstrual_period", "expected_delivery_date", "actual_delivery_date", "last_prenatal_visit", "prenatal_visit_count", "delivery_type", "place_of_delivery", "birth_outcome", "pregnancy_risk_factors", "medical_conditions", "medications", "remarks"] as const;
export type MaternalField = typeof MATERNAL_FIELDS[number];
export type MaternalValues = Record<MaternalField, string>;
export type MaternalState = { errors: Partial<Record<MaternalField, string>>; message: string };
export const PREGNANCY_STATUSES = ["Pregnant", "Delivered", "Miscarriage", "Stillbirth", "Completed"];
export const DELIVERY_TYPES = ["Normal", "Cesarean Section", "Assisted"];
export const BIRTH_OUTCOMES = ["Live Birth", "Stillbirth", "Miscarriage"];

export function emptyMaternalValues(): MaternalValues {
  return { resident_id: "", pregnancy_status: "", last_menstrual_period: "", expected_delivery_date: "", actual_delivery_date: "", last_prenatal_visit: "", prenatal_visit_count: "0", delivery_type: "", place_of_delivery: "", birth_outcome: "", pregnancy_risk_factors: "", medical_conditions: "", medications: "", remarks: "" };
}
export function readMaternalValues(form: FormData): MaternalValues {
  const values = emptyMaternalValues();
  for (const field of MATERNAL_FIELDS) {
    const value = form.get(field);
    values[field] = typeof value === "string" ? value.trim() : "";
  }
  return values;
}
function validDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
export function expectedDelivery(lmp: string): string {
  if (!validDate(lmp)) return "";
  const date = new Date(`${lmp}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 280);
  return date.toISOString().slice(0, 10);
}
export function validateMaternal(values: MaternalValues, today: string): MaternalState["errors"] {
  const errors: MaternalState["errors"] = {};
  const id = Number(values.resident_id);
  if (!/^\d+$/.test(values.resident_id) || !Number.isSafeInteger(id) || id < 1) errors.resident_id = "Select a valid resident.";
  if (!PREGNANCY_STATUSES.includes(values.pregnancy_status)) errors.pregnancy_status = "Select a valid pregnancy status.";
  for (const field of ["last_menstrual_period", "expected_delivery_date", "actual_delivery_date", "last_prenatal_visit"] as const) {
    const value = values[field];
    if (value && (!validDate(value) || (field !== "expected_delivery_date" && value > today))) errors[field] = "Enter a valid date that is not in the future.";
  }
  if (validDate(values.last_menstrual_period)) {
    for (const field of ["expected_delivery_date", "actual_delivery_date"] as const) {
      if (validDate(values[field]) && values[field] < values.last_menstrual_period) errors[field] = "The date must not be before the last menstrual period.";
    }
  }
  const count = values.prenatal_visit_count;
  if (!/^\d+$/.test(count) || Number(count) > 4294967295) errors.prenatal_visit_count = "Enter a whole number between 0 and 4294967295.";
  if (values.delivery_type && !DELIVERY_TYPES.includes(values.delivery_type)) errors.delivery_type = "Select a valid delivery type.";
  if (values.birth_outcome && !BIRTH_OUTCOMES.includes(values.birth_outcome)) errors.birth_outcome = "Select a valid outcome.";
  if ([...values.place_of_delivery].length > 255) errors.place_of_delivery = "This field may not exceed 255 characters.";
  for (const field of ["pregnancy_risk_factors", "medical_conditions", "medications", "remarks"] as const) {
    if ([...values[field]].length > 5000) errors[field] = "This field may not exceed 5000 characters.";
  }
  return errors;
}
