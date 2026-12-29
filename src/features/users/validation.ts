export const STAFF_FIELDS = ["first_name", "middle_name", "last_name", "email", "password", "password_confirmation", "role"] as const;
export type StaffField = typeof STAFF_FIELDS[number];
export type StaffValues = Record<StaffField, string>;
export type StaffState = { errors: Partial<Record<StaffField, string>>; message: string };

export function emptyStaffValues(): StaffValues {
  return { first_name: "", middle_name: "", last_name: "", email: "", password: "", password_confirmation: "", role: "" };
}

export function readStaffValues(form: FormData): StaffValues {
  const values = emptyStaffValues();
  for (const field of STAFF_FIELDS) {
    const value = form.get(field);
    if (typeof value === "string") values[field] = field === "password" || field === "password_confirmation" ? value : value.trim();
  }
  values.email = values.email.toLowerCase();
  return values;
}

export function validateStaff(values: StaffValues, mode: "create" | "edit"): StaffState["errors"] {
  const errors: StaffState["errors"] = {};
  const pattern = mode === "create" ? /^[\p{L}]+(?:[ -][\p{L}]+)*$/u : /^[\p{L}]+(?:[ '’\-][\p{L}]+)*$/u;
  for (const field of ["first_name", "middle_name", "last_name"] as const) {
    const value = values[field];
    if (!value && field !== "middle_name") errors[field] = "This field is required.";
    else if ([...value].length > 255) errors[field] = "This field may not be greater than 255 characters.";
    else if (value && !pattern.test(value)) errors[field] = mode === "create" ? "Use letters, spaces, and hyphens only." : "Use letters, spaces, hyphens, and apostrophes only.";
  }
  if (!values.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email) || [...values.email].length > 255) errors.email = "Enter a valid email address.";
  if (mode === "create" && !values.password) errors.password = "A password is required.";
  else if (values.password && [...values.password].length < 8) errors.password = "The password must be at least 8 characters.";
  else if (values.password && new TextEncoder().encode(values.password).length > 72) errors.password = "The password may not exceed 72 UTF-8 bytes.";
  else if (values.password && values.password !== values.password_confirmation) errors.password = "The password confirmation does not match.";
  if (!["Health Worker", "Official"].includes(values.role)) errors.role = "Select a valid staff role.";
  return errors;
}

export function staffName(values: StaffValues): string {
  return [values.first_name, values.middle_name, values.last_name].filter(Boolean).join(" ").toLowerCase()
    .replace(/(^|[ '’\-])(\p{L})/gu, (_match, separator: string, letter: string) => separator + letter.toUpperCase());
}

export function splitStaffName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return { first_name: parts[0] ?? "", middle_name: parts.length > 2 ? parts.slice(1, -1).join(" ") : "", last_name: parts.length > 1 ? parts[parts.length - 1] : "" };
}
