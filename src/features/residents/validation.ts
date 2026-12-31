import {
  emptyResidentValues,
  type ResidentField,
  type ResidentFormValues,
} from "@/features/residents/types";

export const PUROKS = ["Purok 1", "Purok 2", "Purok 3", "Purok 4", "Purok 5", "Purok 6"];
export const RELATIONSHIPS = [
  "Spouse",
  "Son",
  "Daughter",
  "Father",
  "Mother",
  "Brother",
  "Sister",
  "Grandfather",
  "Grandmother",
  "Grandchild",
  "Other Relative",
  "Non-Relative",
];
export const CIVIL_STATUSES = ["Single", "Married", "Widowed", "Separated", "Divorced"];

const PERSON_NAME_EDIT = /^[\p{L}]+(?:[ '’\-][\p{L}]+)*$/u;
const PERSON_NAME_CREATE = /^[\p{L}]+(?:[ -][\p{L}]+)*$/u;
const LOCAL_MOBILE = /^09\d{2}-?\d{4}-?\d{3}$/;
const INTERNATIONAL_MOBILE = /^639\d{9}$/;

export function readResidentForm(formData: FormData): ResidentFormValues {
  const values = emptyResidentValues();
  for (const key of Object.keys(values) as ResidentField[]) {
    const value = formData.get(key);
    values[key] = typeof value === "string" ? value.trim() : "";
  }
  return values;
}

export function normalizePhilippineMobileNumber(value: string): string {
  const trimmed = value.trim();
  if (!/^[+0-9\s().-]+$/.test(trimmed)) return value;

  let digits = trimmed.replace(/\D/g, "");
  if (digits.startsWith("0063")) digits = digits.slice(2);
  if (/^09\d{9}$/.test(digits)) return `63${digits.slice(1)}`;
  if (/^9\d{9}$/.test(digits)) return `63${digits}`;
  return INTERNATIONAL_MOBILE.test(digits) ? digits : value;
}

export function formatMobileForDisplay(value: string | null): string {
  if (!value) return "—";
  const normalized = normalizePhilippineMobileNumber(value);
  if (!INTERNATIONAL_MOBILE.test(normalized)) return value;
  return `+${normalized.slice(0, 4)} ${normalized.slice(4, 8)} ${normalized.slice(8, 12)}`;
}

export function formatMobileForInput(value: string | null): string {
  if (!value) return "";
  const normalized = normalizePhilippineMobileNumber(value);
  return INTERNATIONAL_MOBILE.test(normalized) ? `0${normalized.slice(2)}` : value;
}

export function barangayAddress(purok: string): string {
  return `${purok}, Esperanza, Pilar, Sorsogon`;
}

export function splitBarangayAddress(value: string | null): { address: string; purok: string | null } {
  const address = (value ?? "").trim();
  for (const purok of PUROKS) {
    for (const suffix of [`${purok}, Esperanza, Pilar, Sorsogon`, purok]) {
      const ending = `, ${suffix}`;
      if (address.endsWith(ending)) {
        return { address: address.slice(0, -ending.length), purok };
      }
    }
  }

  const locality = ", Esperanza, Pilar, Sorsogon";
  const withoutLocality = address.endsWith(locality) ? address.slice(0, -locality.length) : address;
  if (PUROKS.includes(withoutLocality)) return { address: "", purok: withoutLocality };
  return { address: withoutLocality, purok: null };
}

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function validateResidentValues(
  values: ResidentFormValues,
  mode: "create" | "edit",
  today: string,
): { errors: Partial<Record<ResidentField, string>>; normalized: ResidentFormValues } {
  const errors: Partial<Record<ResidentField, string>> = {};
  const normalized = { ...values };
  const isHead = values.is_household_head === "1";
  const personName = mode === "create" ? PERSON_NAME_CREATE : PERSON_NAME_EDIT;
  const fail = (field: ResidentField, message: string) => {
    errors[field] = message;
  };

  if (!["0", "1"].includes(values.is_household_head)) {
    fail("is_household_head", "The household role field is required.");
  }

  if (!isHead) {
    if (!/^[1-9]\d*$/.test(values.household_id)) {
      fail("household_id", "Please select a household for this family member.");
    }
    if (!RELATIONSHIPS.includes(values.relationship_to_head)) {
      fail("relationship_to_head", "Please select a valid relationship to the household head.");
    }
  } else if (
    values.household_id &&
    !/^[1-9]\d*$/.test(values.household_id)
  ) {
    fail("household_id", "The selected household is invalid.");
  }

  for (const field of ["first_name", "last_name"] as const) {
    const value = values[field];
    if (!value) fail(field, "This field is required.");
    else if (value.length > 100) fail(field, "This field may not be greater than 100 characters.");
    else if (!personName.test(value)) {
      fail(
        field,
        mode === "create"
          ? "This field may contain letters, spaces, and hyphens only."
          : "This field may contain letters, spaces, hyphens, and apostrophes only.",
      );
    }
  }

  if (values.middle_name) {
    if (values.middle_name.length > 100) {
      fail("middle_name", "This field may not be greater than 100 characters.");
    } else if (!personName.test(values.middle_name)) {
      fail(
        "middle_name",
        mode === "create"
          ? "This field may contain letters, spaces, and hyphens only."
          : "This field may contain letters, spaces, hyphens, and apostrophes only.",
      );
    }
  }

  const validSuffixes = mode === "create" ? ["Jr.", "Sr."] : ["Jr.", "Sr.", "II", "III", "IV", "V"];
  if (values.suffix && !validSuffixes.includes(values.suffix)) {
    fail("suffix", "Please select a valid suffix.");
  }

  if (!isValidDate(values.birth_date) || values.birth_date > today) {
    fail("birth_date", "The birth date must be a valid date no later than today.");
  }
  if (!["Male", "Female"].includes(values.gender)) {
    fail("gender", "Please select a valid gender.");
  }
  if (!CIVIL_STATUSES.includes(values.civil_status)) {
    fail("civil_status", "Please select a valid civil status.");
  }
  if (!["Active", "Inactive"].includes(values.status)) {
    fail("status", "Please select a valid record status.");
  }

  if (isHead) {
    const normalizedPhone = normalizePhilippineMobileNumber(values.contact_number);
    if (!values.contact_number) {
      fail("contact_number", "The contact number field is required.");
    } else if (
      (mode === "create" && !LOCAL_MOBILE.test(values.contact_number)) ||
      !INTERNATIONAL_MOBILE.test(normalizedPhone)
    ) {
      fail("contact_number", "The contact number must have 11 digits and start with 09 (for example, 0918-7111-344).");
    } else {
      normalized.contact_number = normalizedPhone;
    }
  } else {
    normalized.contact_number = "";
  }

  if (values.email && (values.email.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email))) {
    fail("email", "Please enter a valid email address.");
  }
  if (values.household_address.length > 255) {
    fail("household_address", "The address may not be greater than 255 characters.");
  }
  if (!PUROKS.includes(values.purok)) {
    fail("purok", "Please select a valid Purok.");
  } else if (barangayAddress(values.purok).length > 255) {
    fail("purok", "The selected Purok and locality exceed the address storage limit.");
  }
  if (values.philhealth_number && (!/^\d+$/.test(values.philhealth_number) || values.philhealth_number.length > 50)) {
    fail("philhealth_number", "The PhilHealth number must contain digits only and be at most 50 characters.");
  }

  if (isHead && values.relationship_to_head && !RELATIONSHIPS.includes(values.relationship_to_head)) {
    fail("relationship_to_head", "Please select a valid relationship to the household head.");
  }

  return { errors, normalized };
}

export function residentFullName(values: Pick<ResidentFormValues, "first_name" | "middle_name" | "last_name" | "suffix">): string {
  return [
    values.first_name,
    values.middle_name,
    `${values.last_name}${values.suffix ? `, ${values.suffix}` : ""}`,
  ]
    .filter(Boolean)
    .join(" ");
}
