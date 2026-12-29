export const CHILD_FIELDS = ["resident_id", "assessment_date", "weight_kg", "height_cm", "nutritional_status", "breastfeeding_status", "vitamin_a_status", "vitamin_a_date", "deworming_status", "deworming_date", "developmental_milestones", "health_assessment", "remarks"] as const;
export type ChildField = typeof CHILD_FIELDS[number];
export type ChildValues = Record<ChildField, string>;
export type ChildState = { errors: Partial<Record<ChildField, string>>; message: string };
export const NUTRITION = ["Normal", "Underweight", "Wasted", "Severely Wasted", "Overweight", "Obese"];
export const BREASTFEEDING = ["Exclusive Breastfeeding", "Mixed Feeding", "Formula Feeding", "Not Breastfeeding", "Not Applicable"];
export const PREVENTION = ["Given", "Not Given", "Not Due"];

export function emptyChildValues(today = ""): ChildValues {
  return { resident_id: "", assessment_date: today, weight_kg: "", height_cm: "", nutritional_status: "", breastfeeding_status: "", vitamin_a_status: "", vitamin_a_date: "", deworming_status: "", deworming_date: "", developmental_milestones: "", health_assessment: "", remarks: "" };
}
export function readChildValues(form: FormData): ChildValues {
  const values = emptyChildValues();
  for (const field of CHILD_FIELDS) {
    const value = form.get(field);
    values[field] = typeof value === "string" ? value.trim() : "";
  }
  return values;
}
export function childEarliestBirth(today: string): string {
  const [year, month, day] = today.split("-").map(Number);
  return new Date(Date.UTC(year - 6, month - 1, day)).toISOString().slice(0, 10);
}
function validDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
export function validateChild(values: ChildValues, today: string): ChildState["errors"] {
  const errors: ChildState["errors"] = {};
  const id = Number(values.resident_id);
  if (!/^\d+$/.test(values.resident_id) || !Number.isSafeInteger(id) || id < 1) errors.resident_id = "Select a valid child.";
  for (const field of ["assessment_date", "vitamin_a_date", "deworming_date"] as const) {
    const value = values[field];
    if ((!value && field === "assessment_date") || (value && (!validDate(value) || value > today))) errors[field] = "Enter a valid date that is not in the future.";
  }
  for (const [field, max] of [["weight_kg", 300], ["height_cm", 250]] as const) {
    const value = values[field];
    if (value && (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(value) || !Number.isFinite(Number(value)) || Number(value) < 0 || Number(value) > max)) errors[field] = `Enter a number between 0 and ${max}.`;
  }
  for (const [field, options] of [["nutritional_status", NUTRITION], ["breastfeeding_status", BREASTFEEDING], ["vitamin_a_status", PREVENTION], ["deworming_status", PREVENTION]] as const) {
    if (values[field] && !options.includes(values[field])) errors[field] = "Select a valid status.";
  }
  for (const field of ["developmental_milestones", "health_assessment", "remarks"] as const) if ([...values[field]].length > 5000) errors[field] = "This field may not be greater than 5000 characters.";
  return errors;
}
