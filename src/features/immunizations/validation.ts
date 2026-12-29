export const IMMUNIZATION_FIELDS = ["resident_id", "vaccine_name", "vaccine_type", "dose_number", "date_administered", "next_dose_date", "batch_number", "administered_by", "site_of_administration", "remarks"] as const;
export type ImmunizationField = typeof IMMUNIZATION_FIELDS[number];
export type ImmunizationValues = Record<ImmunizationField, string>;
export type ImmunizationState = { errors: Partial<Record<ImmunizationField, string>>; message: string };

export function emptyImmunizationValues(): ImmunizationValues {
  return { resident_id: "", vaccine_name: "", vaccine_type: "", dose_number: "", date_administered: "", next_dose_date: "", batch_number: "", administered_by: "", site_of_administration: "", remarks: "" };
}

export function readImmunizationValues(form: FormData): ImmunizationValues {
  const values = emptyImmunizationValues();
  for (const field of IMMUNIZATION_FIELDS) {
    const value = form.get(field);
    values[field] = typeof value === "string" ? value.trim() : "";
  }
  return values;
}

export function eligibilityRange(today: string): { earliest: string; latest: string } {
  const [year, month, day] = today.split("-").map(Number);
  const earliest = new Date(Date.UTC(year - 1, month - 1, day));
  const latest = new Date(Date.UTC(year, month - 1, day - 42));
  return { earliest: earliest.toISOString().slice(0, 10), latest: latest.toISOString().slice(0, 10) };
}

function validDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function validateImmunization(values: ImmunizationValues, mode: "create" | "edit", today: string): ImmunizationState["errors"] {
  const errors: ImmunizationState["errors"] = {};
  const id = Number(values.resident_id);
  if (!/^\d+$/.test(values.resident_id) || !Number.isSafeInteger(id) || id < 1) errors.resident_id = "Select a valid resident.";
  if (!values.vaccine_name) errors.vaccine_name = "Vaccine name is required.";
  for (const field of ["vaccine_name", "vaccine_type", "batch_number", "administered_by", "site_of_administration"] as const) {
    if ([...values[field]].length > 255) errors[field] = "This field may not be greater than 255 characters.";
  }
  if ([...values.dose_number].length > 100) errors.dose_number = "This field may not be greater than 100 characters.";
  if ([...values.remarks].length > 5000) errors.remarks = "This field may not be greater than 5000 characters.";
  const administered = mode === "create" ? today : values.date_administered;
  if (!validDate(administered) || administered > today) errors.date_administered = "Enter a valid date that is not in the future.";
  if (values.next_dose_date && (!validDate(values.next_dose_date) || values.next_dose_date < administered)) errors.next_dose_date = "The next dose date must be on or after the date administered.";
  return errors;
}
