export const RESIDENT_FILTERS = [
  "senior_age",
  "senior_registered",
  "pregnant",
  "children_18",
  "children_5",
] as const;

export type ResidentFilter = (typeof RESIDENT_FILTERS)[number];

export const RESIDENT_FIELDS = [
  "household_id",
  "is_household_head",
  "relationship_to_head",
  "first_name",
  "middle_name",
  "last_name",
  "suffix",
  "birth_date",
  "gender",
  "contact_number",
  "email",
  "household_address",
  "purok",
  "civil_status",
  "philhealth_number",
  "status",
] as const;

export type ResidentField = (typeof RESIDENT_FIELDS)[number];

export type ResidentFormValues = Record<ResidentField, string>;

export type ResidentFormState = {
  values: ResidentFormValues;
  errors: Partial<Record<ResidentField, string>>;
  message: string;
};

export type ResidentHousehold = {
  id: number;
  householdCode: string;
  headName: string;
  address: string;
  contactNumber: string | null;
};

export type ResidentListRow = {
  id: number;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string | null;
  gender: string | null;
  birthDate: string | null;
  contactNumber: string | null;
  address: string | null;
  status: string | null;
  createdAt: string | null;
};

export type ResidentDetail = ResidentFormValues & {
  id: number;
  fullName: string;
  createdAt: string | null;
  updatedAt: string | null;
  household: ResidentHousehold | null;
};

export function emptyResidentValues(): ResidentFormValues {
  return {
    household_id: "",
    is_household_head: "0",
    relationship_to_head: "",
    first_name: "",
    middle_name: "",
    last_name: "",
    suffix: "",
    birth_date: "",
    gender: "",
    contact_number: "",
    email: "",
    household_address: "",
    purok: "",
    civil_status: "",
    philhealth_number: "",
    status: "Active",
  };
}
