import { normalizePhilippineMobileNumber } from "@/features/residents/validation";

export const AUDIENCE_TYPES = ["specific", "senior", "children", "maternal_care", "immunization", "general", "age_bracket"] as const;
export type AudienceType = typeof AUDIENCE_TYPES[number];
export type AudienceInput = { target: string; ids: string[]; minAge: string; maxAge: string };
export type AudienceResident = {
  id: number; household_id: number | null; household_code: string | null; is_household_head: number;
  first_name: string; middle_name: string | null; last_name: string; suffix: string | null;
  birth_date: string | null; contact_number: string | null; senior: number; maternal: number; immunized: number;
};
export type AudiencePreview = { residents: string[]; recipients: string[]; households: number };
export type PreviewState = { error: string; key?: string; preview?: AudiencePreview };

export function audienceKey(input: AudienceInput): string {
  return JSON.stringify([input.target, input.target === "specific" ? [...input.ids].sort() : [], input.target === "age_bracket" ? input.minAge : "", input.target === "age_bracket" ? input.maxAge : ""]);
}

export function audienceError(input: AudienceInput): string {
  if (!AUDIENCE_TYPES.some((target) => target === input.target)) return "Select a valid target audience.";
  if (input.target === "specific" && (!input.ids.length || input.ids.some((id) => !/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) || new Set(input.ids).size !== input.ids.length)) return "Select at least one active resident.";
  if (input.target === "age_bracket") {
    if (!/^\d+$/.test(input.minAge) || !/^\d+$/.test(input.maxAge) || Number(input.minAge) > 255 || Number(input.maxAge) > 255 || Number(input.maxAge) < Number(input.minAge)) return "Enter a valid age range between 0 and 255.";
  }
  return "";
}
function name(resident: AudienceResident): string {
  return [resident.first_name, resident.middle_name, `${resident.last_name}${resident.suffix ? `, ${resident.suffix}` : ""}`].filter(Boolean).join(" ");
}
function age(birth: string | null, today: string): number | null {
  if (!birth || !/^\d{4}-\d{2}-\d{2}$/.test(birth) || birth > today) return null;
  const parsed = new Date(`${birth}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== birth) return null;
  return Number(today.slice(0, 4)) - Number(birth.slice(0, 4)) - (today.slice(5) < birth.slice(5) ? 1 : 0);
}
export function resolveAudience(input: AudienceInput, all: AudienceResident[], today: string): AudiencePreview {
  const ids = new Set(input.ids.map(Number));
  const qualifying = all.filter((resident) => {
    const years = age(resident.birth_date, today);
    switch (input.target) {
      case "specific": return ids.has(Number(resident.id));
      case "senior": return !!resident.senior;
      case "children": return years !== null && years <= 5;
      case "maternal_care": return !!resident.maternal;
      case "immunization": return !!resident.immunized;
      case "general": return true;
      case "age_bracket": return years !== null && years >= Number(input.minAge) && years <= Number(input.maxAge);
      default: return false;
    }
  });
  const heads = new Map<number, AudienceResident>();
  for (const resident of all) if (resident.household_id && resident.household_code && resident.is_household_head && !heads.has(resident.household_id)) heads.set(resident.household_id, resident);
  const householdIds = new Set(qualifying.filter((resident) => resident.household_id && resident.household_code).map((resident) => resident.household_id));
  const direct = ["specific", "maternal_care", "immunization"].includes(input.target);
  const contacts = direct
    ? qualifying.map((resident) => ({ resident, phone: resident.household_id ? heads.get(resident.household_id)?.contact_number : resident.contact_number }))
    : [
      ...[...householdIds].flatMap((id) => { const head = id ? heads.get(id) : undefined; return head ? [{ resident: head, phone: head.contact_number }] : []; }),
      ...qualifying.filter((resident) => resident.household_id === null).map((resident) => ({ resident, phone: resident.contact_number })),
    ];
  const seen = new Set<string>();
  const recipients = contacts.flatMap(({ resident, phone }) => {
    const normalized = normalizePhilippineMobileNumber((phone ?? "").trim());
    if (!/^639\d{9}$/.test(normalized) || seen.has(normalized)) return [];
    seen.add(normalized);
    return [name(resident)];
  });
  return { residents: qualifying.map(name), recipients, households: householdIds.size };
}
