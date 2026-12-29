import { normalizePhilippineMobileNumber } from "@/features/residents/validation";

export const SETTING_FIELDS = ["health_center_name", "barangay", "municipality", "province", "health_center_address", "contact_number", "email", "timezone", "locale", "date_format", "records_per_page", "event_reminders_enabled", "event_reminder_days"] as const;
export type SettingField = typeof SETTING_FIELDS[number];
export type SettingValues = Record<SettingField, string>;
export type SettingsState = { errors: Partial<Record<SettingField, string>>; message: string; success?: boolean };
export const SETTING_DEFAULTS: SettingValues = { health_center_name: "", barangay: "", municipality: "", province: "", health_center_address: "", contact_number: "", email: "", timezone: "Asia/Manila", locale: "en", date_format: "F d, Y", records_per_page: "20", event_reminders_enabled: "1", event_reminder_days: "7" };

export function readSettings(form: FormData): SettingValues {
  const values = { ...SETTING_DEFAULTS };
  for (const field of SETTING_FIELDS) {
    const value = form.get(field);
    values[field] = typeof value === "string" ? value.trim() : "";
  }
  values.contact_number = values.contact_number ? normalizePhilippineMobileNumber(values.contact_number) : "";
  return values;
}
export function validateSettings(values: SettingValues): SettingsState["errors"] {
  const errors: SettingsState["errors"] = {};
  for (const [field, max] of [["health_center_name", 255], ["barangay", 100], ["municipality", 100], ["province", 100], ["health_center_address", 500]] as const) {
    if (!values[field] || [...values[field]].length > max) errors[field] = `This field is required and may not exceed ${max} characters.`;
  }
  if (values.contact_number && !/^639\d{9}$/.test(values.contact_number)) errors.contact_number = "Enter a valid Philippine mobile number.";
  if (values.email && (values.email.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email))) errors.email = "Enter a valid email address.";
  try {
    if (!values.timezone) throw new RangeError("Missing timezone");
    new Intl.DateTimeFormat("en", { timeZone: values.timezone });
  } catch (error) {
    if (!(error instanceof RangeError)) throw error;
    errors.timezone = "Select a valid timezone.";
  }
  if (!["en", "fil"].includes(values.locale)) errors.locale = "Select a valid locale.";
  if (!["F d, Y", "M d, Y", "Y-m-d", "m/d/Y", "d/m/Y"].includes(values.date_format)) errors.date_format = "Select a valid date format.";
  if (!/^\d+$/.test(values.records_per_page) || Number(values.records_per_page) < 10 || Number(values.records_per_page) > 100) errors.records_per_page = "Enter a number between 10 and 100.";
  if (!["0", "1"].includes(values.event_reminders_enabled)) errors.event_reminders_enabled = "Select a valid reminder setting.";
  if (!/^\d+$/.test(values.event_reminder_days) || Number(values.event_reminder_days) < 1 || Number(values.event_reminder_days) > 30) errors.event_reminder_days = "Enter a number between 1 and 30.";
  return errors;
}
