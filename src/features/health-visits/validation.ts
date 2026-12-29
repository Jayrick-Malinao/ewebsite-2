export const VISIT_TYPES = ["General Consultation", "Follow-up", "Prenatal", "Postnatal", "Child Health", "Senior Citizen", "Immunization", "Other"] as const;
export const VISIT_FIELDS = ["resident_id", "visit_date", "visit_type", "chief_complaint", "assessment", "treatment", "remarks", "attended_by"] as const;
export type VisitField = typeof VISIT_FIELDS[number];
export type VisitValues = Record<VisitField, string>;
export type VisitState = { errors: Partial<Record<VisitField, string>>; message: string };

export function emptyVisitValues(attendedBy = ""): VisitValues {
  return { resident_id: "", visit_date: "", visit_type: "", chief_complaint: "", assessment: "", treatment: "", remarks: "", attended_by: attendedBy };
}

export function readVisitValues(form: FormData): VisitValues {
  const values = emptyVisitValues();
  for (const field of VISIT_FIELDS) {
    const value = form.get(field);
    values[field] = typeof value === "string" ? value.trim() : "";
  }
  return values;
}

export function validateVisit(values: VisitValues, mode: "create" | "edit", now: Date): VisitState["errors"] {
  const errors: VisitState["errors"] = {};
  const id = Number(values.resident_id);
  if (!/^\d+$/.test(values.resident_id) || !Number.isSafeInteger(id) || id < 1) errors.resident_id = "Select a valid resident.";
  if (mode === "edit") {
    const date = values.visit_date;
    const parsed = new Date(`${date}:00+08:00`);
    const validDate = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(date) && !Number.isNaN(parsed.getTime()) &&
      new Date(parsed.getTime() + 8 * 60 * 60 * 1000).toISOString().slice(0, 16) === date;
    if (!validDate || parsed > now) errors.visit_date = "Enter a valid visit date and time that is not in the future.";
  }
  if (values.visit_type && !VISIT_TYPES.some((item) => item === values.visit_type)) errors.visit_type = "Select a valid visit type.";
  for (const field of ["chief_complaint", "assessment", "treatment", "remarks"] as const) {
    if ([...values[field]].length > 5000) errors[field] = "This field may not be greater than 5000 characters.";
  }
  if ([...values.attended_by].length > 255) errors.attended_by = "This field may not be greater than 255 characters.";
  else if (values.attended_by && !/^[\p{L}]+(?:[ '’\-][\p{L}]+)*$/u.test(values.attended_by)) errors.attended_by = "The attended by field may contain letters, spaces, hyphens, and apostrophes only.";
  return errors;
}
