"use client";

import "@/styles/design-system.css";
import Link from "next/link";
import { useActionState, useEffect, useState, type FormEvent } from "react";
import { Toast, ToastViewport } from "@/components/ui/Toast";
import { barangayAddress, CIVIL_STATUSES, PUROKS } from "@/features/residents/validation";
import {
  emptyHouseholdErrors, emptyPerson, hasHouseholdErrors, RELATIONSHIPS, validateHousehold,
  type HouseholdErrors, type HouseholdPerson, type HouseholdState, type HouseholdValues, type PersonField,
} from "@/features/households/validation";
import { ageAt } from "@/lib/dates";

const FORM_ERROR = "Please review and correct the form errors.";

type Field = PersonField | "contact_number";

type Props = {
  mode: "create" | "edit";
  today: string;
  initial: HouseholdValues;
  action: (state: HouseholdState, form: FormData) => Promise<HouseholdState>;
  cancelHref: string;
  submitLabel: string;
};

function cleanName(raw: string, mode: "create" | "edit"): string {
  const allowed = mode === "edit" ? /[^\p{L} '’-]/gu : /[^\p{L} -]/gu;
  return raw
    .replace(allowed, "")
    .replace(/(^|[ '’-])(\p{L})/gu, (_, separator: string, letter: string) => separator + letter.toUpperCase());
}

function sanitize(mode: "create" | "edit", field: Field, raw: string): string {
  if (field === "contact_number") return raw.replace(/\D/g, "").slice(0, 11);
  if (field === "philhealth_number") return raw.replace(/\D/g, "");
  if (field === "first_name" || field === "middle_name" || field === "last_name") return cleanName(raw, mode);
  return raw;
}

export default function HouseholdForm({ mode, today, initial, action, cancelHref, submitLabel }: Props) {
  const [state, formAction, pending] = useActionState(action, { errors: emptyHouseholdErrors(), message: "" } as HouseholdState);
  const [values, setValues] = useState<HouseholdValues>(initial);
  const [clientErrors, setClientErrors] = useState<HouseholdErrors>(emptyHouseholdErrors);
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null);

  useEffect(() => {
    if (state.message) setToast({ id: Date.now(), message: state.message });
  }, [state]);

  const errors: HouseholdErrors = {
    household: { ...state.errors.household, ...clientErrors.household },
    head: { ...state.errors.head, ...clientErrors.head },
    members: values.members.map((_, index) => ({ ...state.errors.members[index], ...clientErrors.members[index] })),
  };

  const setHousehold = (field: "purok" | "status", value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setClientErrors((current) => ({ ...current, household: { ...current.household, [field]: "" } }));
  };

  const setField = (index: number | null, field: Field, raw: string) => {
    const value = sanitize(mode, field, raw);
    if (index === null) {
      setValues((current) => ({ ...current, head: { ...current.head, [field]: value } }));
      setClientErrors((current) => ({ ...current, head: { ...current.head, [field]: "" } }));
    } else {
      setValues((current) => ({
        ...current,
        members: current.members.map((member, position) => (position === index ? { ...member, [field]: value } : member)),
      }));
      setClientErrors((current) => ({
        ...current,
        members: current.members.map((item, position) => (position === index ? { ...item, [field]: "" } : item)),
      }));
    }
  };

  const addMember = () => {
    setValues((current) => ({ ...current, members: [...current.members, { ...emptyPerson(), purok: current.purok }] }));
  };

  const removeMember = (index: number) => {
    setValues((current) => ({ ...current, members: current.members.filter((_, position) => position !== index) }));
    setClientErrors((current) => ({ ...current, members: current.members.filter((_, position) => position !== index) }));
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    const invalid = validateHousehold(values, today);
    setClientErrors(invalid);
    if (hasHouseholdErrors(invalid)) {
      event.preventDefault();
      setToast({ id: Date.now(), message: FORM_ERROR });
    }
  };

  const renderPerson = (index: number | null) => {
    const person = (index === null ? values.head : values.members[index]) as HouseholdPerson & Record<string, string>;
    const fieldErrors: Record<string, string> = (index === null ? errors.head : errors.members[index]) ?? {};
    const prefix = index === null ? "head" : `members.${index}`;

    const text = (
      name: Field,
      label: string,
      options: { required?: boolean; type?: string; maxLength?: number; placeholder?: string; inputMode?: "numeric" } = {},
    ) => (
      <label className="resident-form-field" key={name}>
        <span>{label}{options.required && " *"}</span>
        <input
          name={`${prefix}.${name}`}
          type={options.type ?? "text"}
          required={options.required}
          maxLength={options.maxLength}
          placeholder={options.placeholder}
          inputMode={options.inputMode}
          max={name === "birth_date" ? today : undefined}
          value={person[name] ?? ""}
          onChange={(event) => setField(index, name, event.target.value)}
        />
        {fieldErrors[name] && <small className="resident-field-error" role="alert">{fieldErrors[name]}</small>}
      </label>
    );

    const select = (name: Field, label: string, options: readonly string[], placeholder: string, required = true) => (
      <label className="resident-form-field" key={name}>
        <span>{label}{required && " *"}</span>
        <select
          name={`${prefix}.${name}`}
          required={required}
          value={person[name] ?? ""}
          onChange={(event) => setField(index, name, event.target.value)}
        >
          <option value="">{placeholder}</option>
          {options.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
        {fieldErrors[name] && <small className="resident-field-error" role="alert">{fieldErrors[name]}</small>}
      </label>
    );

    return (
      <div className="resident-form-card__body visit-fields">
        <input type="hidden" name={`${prefix}.id`} value={person.id ?? ""} />
        {text("first_name", "First Name", { required: true, maxLength: 255 })}
        {text("middle_name", "Middle Name", { maxLength: 255 })}
        {text("last_name", "Last Name", { required: true, maxLength: 255 })}
        {select("suffix", "Suffix", ["Jr.", "Sr."], "None", false)}
        {text("birth_date", "Birth Date", { required: true, type: "date" })}
        <label className="resident-form-field">
          <span>Age</span>
          <input readOnly placeholder="—" value={person.birth_date ? (ageAt(person.birth_date, today) ?? "N/A") : ""} />
        </label>
        {select("gender", "Gender", ["Male", "Female"], "Select gender")}
        {select("civil_status", "Civil Status", CIVIL_STATUSES, "Select civil status")}
        {text("email", "Email", { type: "email", maxLength: 255 })}
        {text("philhealth_number", "PhilHealth Number", { maxLength: 255, inputMode: "numeric" })}
        {index === null && text("contact_number", "Contact Number", {
          required: true, maxLength: 11, inputMode: "numeric", placeholder: "09171234567",
        })}
        {index !== null && select("relationship_to_head", "Relationship to Head", RELATIONSHIPS, "Select relationship")}
        {index !== null && select("purok", "Purok", PUROKS, "Select purok")}
        {index !== null && select("status", "Status", ["Active", "Inactive"], "Select status")}
      </div>
    );
  };

  return (
    <form className="visit-form" action={formAction} onSubmit={onSubmit}>
      <input type="hidden" name="member_count" value={values.members.length} />
      {toast && (
        <ToastViewport key={toast.id}>
          <Toast tone="error" message={toast.message} duration={3000} onDismiss={() => setToast(null)} />
        </ToastViewport>
      )}

      <section className="resident-form-card">
        <div className="resident-form-card__heading">
          <span>H</span>
          <div><h2>Household Information</h2><p>Choose the purok and household status.</p></div>
        </div>
        <div className="resident-form-card__body visit-fields">
          <label className="resident-form-field">
            <span>Purok *</span>
            <select name="purok" required value={values.purok} onChange={(event) => setHousehold("purok", event.target.value)}>
              <option value="">Select purok</option>
              {PUROKS.map((purok) => <option key={purok} value={purok}>{purok}</option>)}
            </select>
            {errors.household.purok && <small className="resident-field-error" role="alert">{errors.household.purok}</small>}
          </label>
          <label className="resident-form-field">
            <span>Household Status *</span>
            <select name="status" required value={values.status} onChange={(event) => setHousehold("status", event.target.value)}>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
            {errors.household.status && <small className="resident-field-error" role="alert">{errors.household.status}</small>}
          </label>
          <p className="resident-form-hint">
            Address: {values.purok ? barangayAddress(values.purok) : "Select a purok to see the address."}
          </p>
        </div>
      </section>

      <section className="resident-form-card">
        <div className="resident-form-card__heading">
          <span>H</span>
          <div>
            <h2>Household Head</h2>
            <p>The contact number entered here is used for the household and every family member.</p>
          </div>
        </div>
        {renderPerson(null)}
        {errors.household.head_name && <small className="resident-field-error" role="alert">{errors.household.head_name}</small>}
      </section>

      {values.members.map((member, index) => (
        <section className="resident-form-card" key={index}>
          <div className="resident-form-card__heading">
            <span>M</span>
            <div>
              <h2>Family Member {index + 1}</h2>
              <p>{member.id ? "Existing family member" : "New family member"}</p>
            </div>
            <button type="button" className="resident-button resident-button--secondary" onClick={() => removeMember(index)}>
              Remove
            </button>
          </div>
          {renderPerson(index)}
        </section>
      ))}

      <div>
        <button type="button" className="resident-button resident-button--secondary" onClick={addMember}>
          + Add Family Member
        </button>
        {mode === "edit" && (
          <p className="resident-form-hint">
            Family members removed from this list are deleted when you save, along with their health and other records.
          </p>
        )}
      </div>

      <div className="visit-form-actions">
        <Link href={cancelHref} className="resident-button resident-button--secondary">Cancel</Link>
        <button className="resident-button resident-button--primary" disabled={pending}>
          {pending ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
