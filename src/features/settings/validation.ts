import { staffName, validateStaff, type StaffValues } from "@/features/users/validation";

export type AccountState = { errors: Record<string, string>; message: string; success?: boolean };
export type ProfileValues = Pick<StaffValues, "first_name" | "middle_name" | "last_name" | "email">;
export type PasswordValues = { current_password: string; password: string; password_confirmation: string };

function field(form: FormData, name: string): string {
  const value = form.get(name);
  return typeof value === "string" ? value : "";
}
export function readProfile(form: FormData): ProfileValues {
  return { first_name: field(form, "first_name").trim(), middle_name: field(form, "middle_name").trim(), last_name: field(form, "last_name").trim(), email: field(form, "email").trim().toLowerCase() };
}
export function readPassword(form: FormData): PasswordValues {
  return { current_password: field(form, "current_password"), password: field(form, "password"), password_confirmation: field(form, "password_confirmation") };
}

export function validateProfile(values: ProfileValues): Record<string, string> {
  const staff = { ...values, email: values.email.toLowerCase(), password: "", password_confirmation: "", role: "Official" };
  const errors = validateStaff(staff, "edit");
  if ([...staffName(staff)].length > 255) errors.first_name = "The full name may not exceed 255 characters.";
  return errors;
}

export function validatePassword(values: PasswordValues): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!values.current_password) errors.current_password = "Enter your current password.";
  if (!values.password || [...values.password].length < 8) errors.password = "The password must be at least 8 characters.";
  else if (new TextEncoder().encode(values.password).length > 72) errors.password = "The password may not exceed 72 UTF-8 bytes.";
  if (values.password !== values.password_confirmation) errors.password_confirmation = "The password confirmation does not match.";
  return errors;
}
