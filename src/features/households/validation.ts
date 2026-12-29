import { CIVIL_STATUSES, PUROKS, normalizePhilippineMobileNumber } from "@/features/residents/validation";

export const RELATIONSHIPS = ["Son", "Daughter", "Wife", "Husband", "Mother", "Father", "Grandmother", "Grandfather", "Sister", "Brother", "Grandchild", "Other Relative", "Other"];

export const PERSON_FIELDS = [
  "first_name", "middle_name", "last_name", "suffix", "birth_date", "gender", "civil_status",
  "email", "philhealth_number", "purok", "relationship_to_head", "status",
] as const;

export type PersonField = (typeof PERSON_FIELDS)[number];
export type HouseholdPerson = Record<PersonField, string> & { id: string };
export type HeadPerson = HouseholdPerson & { contact_number: string };
export type HouseholdValues = { purok: string; status: string; head: HeadPerson; members: HouseholdPerson[] };
export type HouseholdErrors = { household: Record<string, string>; head: Record<string, string>; members: Record<string, string>[] };
export type HouseholdState = { errors: HouseholdErrors; message: string };

export function emptyPerson(): HouseholdPerson {
  return {
    id: "", first_name: "", middle_name: "", last_name: "", suffix: "", birth_date: "", gender: "",
    civil_status: "", email: "", philhealth_number: "", purok: "", relationship_to_head: "", status: "Active",
  };
}

export function emptyHead(): HeadPerson {
  return { ...emptyPerson(), contact_number: "" };
}

export function emptyHouseholdErrors(): HouseholdErrors {
  return { household: {}, head: {}, members: [] };
}

export function headFullName(head: HouseholdPerson): string {
  return `${head.first_name} ${head.middle_name} ${head.last_name}`.trim() + (head.suffix ? `, ${head.suffix}` : "");
}

// New records use letters, spaces and hyphens. Existing records may also contain apostrophes.
const CREATE_NAME = /^[\p{L}]+(?:[ -][\p{L}]+)*$/u;
const EXISTING_NAME = /^[\p{L}]+(?:[ '’-][\p{L}]+)*$/u;

function validContact(value: string): boolean {
  return /^09\d{2}-?\d{4}-?\d{3}$/.test(value) && /^639\d{9}$/.test(normalizePhilippineMobileNumber(value));
}

function validatePerson(person: HouseholdPerson, head: boolean, today: string): Record<string, string> {
  const result: Record<string, string> = {};
  const nameRule = person.id ? EXISTING_NAME : CREATE_NAME;

  for (const field of ["first_name", "middle_name", "last_name"] as const) {
    const value = person[field];
    if ((!value && field !== "middle_name") || (value && (!nameRule.test(value) || [...value].length > 255))) {
      result[field] = "Enter a valid name of up to 255 characters.";
    }
  }
  if (person.suffix && !["Jr.", "Sr."].includes(person.suffix)) result.suffix = "Select a valid suffix.";

  const date = /^\d{4}-\d{2}-\d{2}$/.test(person.birth_date) ? new Date(`${person.birth_date}T00:00:00Z`) : new Date(NaN);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== person.birth_date || person.birth_date > today) {
    result.birth_date = "Enter a valid birth date not in the future.";
  }
  if (!["Male", "Female"].includes(person.gender)) result.gender = "Select a gender.";
  if (!CIVIL_STATUSES.includes(person.civil_status)) result.civil_status = "Select a civil status.";
  if (person.email && ([...person.email].length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(person.email))) result.email = "Enter a valid email address.";
  if (person.philhealth_number && (!/^\d+$/.test(person.philhealth_number) || person.philhealth_number.length > 255)) {
    result.philhealth_number = "Enter up to 255 digits.";
  }
  if (!head && !PUROKS.includes(person.purok)) result.purok = "Select a valid purok.";
  if (!head && !RELATIONSHIPS.includes(person.relationship_to_head)) result.relationship_to_head = "Select a relationship.";
  if (!head && !["Active", "Inactive"].includes(person.status)) result.status = "Select a valid status.";
  return result;
}

export function validateHousehold(values: HouseholdValues, today: string): HouseholdErrors {
  const errors = emptyHouseholdErrors();
  if (!PUROKS.includes(values.purok)) errors.household.purok = "Select a valid purok.";
  if (!["Active", "Inactive"].includes(values.status)) errors.household.status = "Select a valid status.";
  errors.head = validatePerson(values.head, true, today);
  if (!validContact(values.head.contact_number)) errors.head.contact_number = "Enter a valid 11-digit mobile number starting with 09.";
  errors.members = values.members.map((member) => validatePerson(member, false, today));
  if ([...headFullName(values.head)].length > 255) {
    errors.household.head_name = "The combined household head name exceeds the database limit of 255 characters.";
  }
  return errors;
}

export function hasHouseholdErrors(errors: HouseholdErrors): boolean {
  return Boolean(
    Object.keys(errors.household).length ||
    Object.keys(errors.head).length ||
    errors.members.some((item) => Object.keys(item).length),
  );
}
