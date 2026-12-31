"use client";

import { useActionState, useState, type ChangeEvent, type ReactNode } from "react";
import Link from "next/link";
import { createResident, updateResident } from "@/features/residents/actions";
import type {
  ResidentField,
  ResidentFormState,
  ResidentFormValues,
  ResidentHousehold,
} from "@/features/residents/types";
import { CIVIL_STATUSES, PUROKS, RELATIONSHIPS } from "@/features/residents/validation";

type Props = {
  mode: "create" | "edit";
  residentId?: number;
  initialValues: ResidentFormValues;
  households: ResidentHousehold[];
  today: string;
};

const EMPTY_ERRORS: ResidentFormState["errors"] = {};

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="resident-form-card">
      <div className="resident-form-card__heading">
        <span aria-hidden="true">{title.slice(0, 1)}</span>
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
      </div>
      <div className="resident-form-card__body">{children}</div>
    </section>
  );
}

function Field({
  name,
  label,
  value,
  error,
  required = false,
  type = "text",
  maxLength,
  placeholder,
  autoComplete,
  inputMode,
  disabled = false,
  min,
  max,
  pattern,
  title,
  onChange,
}: {
  name: ResidentField;
  label: string;
  value: string;
  error?: string;
  required?: boolean;
  type?: string;
  maxLength?: number;
  placeholder?: string;
  autoComplete?: string;
  inputMode?: "numeric" | "text" | "email" | "tel" | "url" | "search" | "decimal" | "none";
  disabled?: boolean;
  min?: string;
  max?: string;
  pattern?: string;
  title?: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <label className="resident-form-field">
      <span>{label}{required && <b aria-hidden="true"> *</b>}</span>
      <input
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        maxLength={maxLength}
        placeholder={placeholder}
        autoComplete={autoComplete}
        inputMode={inputMode}
        disabled={disabled}
        min={min}
        max={max}
        pattern={pattern}
        title={title}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-error` : undefined}
      />
      {error && <small id={`${name}-error`} className="resident-field-error">{error}</small>}
    </label>
  );
}

function SelectField({
  name,
  label,
  value,
  error,
  options,
  required = false,
  disabled = false,
  emptyLabel,
  onChange,
}: {
  name: ResidentField;
  label: string;
  value: string;
  error?: string;
  options: string[];
  required?: boolean;
  disabled?: boolean;
  emptyLabel?: string;
  onChange: (event: ChangeEvent<HTMLSelectElement>) => void;
}) {
  return (
    <label className="resident-form-field">
      <span>{label}{required && <b aria-hidden="true"> *</b>}</span>
      <select
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-error` : undefined}
      >
        {emptyLabel !== undefined && <option value="">{emptyLabel}</option>}
        {options.map((option) => <option value={option} key={option}>{option}</option>)}
      </select>
      {error && <small id={`${name}-error`} className="resident-field-error">{error}</small>}
    </label>
  );
}

export default function ResidentForm({
  mode,
  residentId,
  initialValues,
  households,
  today,
}: Props) {
  const action = mode === "create"
    ? createResident
    : updateResident.bind(null, residentId ?? 0);
  const [state, formAction, pending] = useActionState(action, {
    values: initialValues,
    errors: EMPTY_ERRORS,
    message: "",
  });
  const [values, setValues] = useState(initialValues);
  const [householdSearch, setHouseholdSearch] = useState(() => {
    const household = households.find((item) => String(item.id) === initialValues.household_id);
    return household
      ? `${household.householdCode} — ${household.headName || "No household head assigned"}`
      : "";
  });
  const isHead = mode === "edit" ? initialValues.is_household_head === "1" : values.is_household_head === "1";

  function changeField(name: ResidentField, value: string) {
    setValues((current) => ({ ...current, [name]: value }));
  }

  function updateHouseholdSearch(value: string) {
    setHouseholdSearch(value);
    const match = households.find(
      (item) => `${item.householdCode} — ${item.headName || "No household head assigned"}` === value,
    );
    setValues((current) => ({ ...current, household_id: match ? String(match.id) : "" }));
  }

  function changeRole(value: string) {
    const head = value === "1";
    setValues((current) => ({
      ...current,
      is_household_head: value,
      household_id: head ? "" : current.household_id,
      relationship_to_head: head ? "" : current.relationship_to_head,
    }));
    if (head) setHouseholdSearch("");
  }

  const field = (name: ResidentField) => ({
    value: values[name],
    error: state.errors[name],
    onChange: (event: ChangeEvent<HTMLInputElement>) => changeField(name, event.target.value),
  });
  return (
    <form action={formAction} className="resident-form">
      {state.message && <div className="resident-form-alert" role="alert">{state.message}</div>}
      {Object.keys(state.errors).length > 0 && (
        <div className="resident-form-alert" role="alert">
          <p>Please review the following fields before saving:</p>
          <ul>
            {Object.entries(state.errors).map(([name, error]) => (
              <li key={name}>{name.replaceAll("_", " ")}: {error}</li>
            ))}
          </ul>
        </div>
      )}

      {mode === "create" ? (
        <Section
          title="Household Information"
          description="Select the household and specify this resident's household role."
        >
          <div className="resident-form-grid resident-form-grid--two">
            <label className="resident-form-field resident-form-field--wide">
              <span>Household<b aria-hidden="true"> *</b></span>
              <input
                type="text"
                list="resident-household-options"
                value={householdSearch}
                onChange={(event) => updateHouseholdSearch(event.target.value)}
                placeholder="Search or type a household"
                autoComplete="off"
                required={!isHead}
                disabled={isHead}
                aria-invalid={Boolean(state.errors.household_id)}
                aria-describedby={state.errors.household_id ? "household_id-error" : undefined}
              />
              <datalist id="resident-household-options">
                {households.map((household) => (
                  <option
                    key={household.id}
                    value={`${household.householdCode} — ${household.headName || "No household head assigned"}`}
                  />
                ))}
              </datalist>
              <input type="hidden" name="household_id" value={values.household_id} />
              {households.length === 0 && (
                <small className="resident-form-hint">Please create a household before adding a resident.</small>
              )}
              {state.errors.household_id && (
                <small id="household_id-error" className="resident-field-error">{state.errors.household_id}</small>
              )}
            </label>
            <label className="resident-form-field">
              <span>Household Role<b aria-hidden="true"> *</b></span>
              <select
                name="is_household_head"
                value={values.is_household_head}
                onChange={(event) => changeRole(event.target.value)}
                required
                aria-invalid={Boolean(state.errors.is_household_head)}
              >
                <option value="0">Family Member</option>
                <option value="1">Household Head</option>
              </select>
              {state.errors.is_household_head && (
                <small className="resident-field-error">{state.errors.is_household_head}</small>
              )}
            </label>
            <SelectField
              name="relationship_to_head"
              label="Relationship to Household Head"
              value={values.relationship_to_head}
              error={state.errors.relationship_to_head}
              options={RELATIONSHIPS}
              emptyLabel="Select relationship"
              disabled={isHead}
              onChange={(event) => changeField("relationship_to_head", event.target.value)}
            />
            <p className="resident-form-hint resident-form-field--wide">
              {isHead
                ? "Relationship is not required for the household head."
                : "Select the resident's relationship to the household head."}
            </p>
          </div>
        </Section>
      ) : (
        <>
          <input type="hidden" name="household_id" value={values.household_id} />
          <input type="hidden" name="is_household_head" value={values.is_household_head} />
          <input type="hidden" name="relationship_to_head" value={values.relationship_to_head} />
        </>
      )}

      <Section
        title="Personal Information"
        description={mode === "create"
          ? "Enter the resident's basic personal information."
          : "Update the resident's demographic information."}
      >
        <div className="resident-form-grid resident-form-grid--four">
          <Field
            name="first_name"
            label="First Name"
            required
            maxLength={mode === "create" ? 100 : 255}
            autoComplete="given-name"
            placeholder={mode === "create" ? "Enter first name" : undefined}
            {...field("first_name")}
          />
          <Field
            name="middle_name"
            label="Middle Name"
            maxLength={mode === "create" ? 100 : 255}
            autoComplete="additional-name"
            placeholder={mode === "create" ? "Enter middle name" : undefined}
            {...field("middle_name")}
          />
          <Field
            name="last_name"
            label="Last Name"
            required
            maxLength={mode === "create" ? 100 : 255}
            autoComplete="family-name"
            placeholder={mode === "create" ? "Enter last name" : undefined}
            {...field("last_name")}
          />
          <SelectField
            name="suffix"
            label="Suffix"
            value={values.suffix}
            error={state.errors.suffix}
            options={mode === "create" ? ["Jr.", "Sr."] : ["Jr.", "Sr.", "II", "III", "IV", "V"]}
            emptyLabel="None"
            onChange={(event) => changeField("suffix", event.target.value)}
          />
          <Field
            name="birth_date"
            label="Birth Date"
            type="date"
            required
            max={today}
            {...field("birth_date")}
          />
          <label className="resident-form-field">
            <span>Age</span>
            <input
              type="text"
              readOnly
              value={values.birth_date ? residentAge(values.birth_date, today) : ""}
              aria-label="Age"
            />
          </label>
          <SelectField
            name="gender"
            label="Gender"
            value={values.gender}
            error={state.errors.gender}
            options={["Male", "Female"]}
            emptyLabel="Select gender"
            required
            onChange={(event) => changeField("gender", event.target.value)}
          />
          <SelectField
            name="civil_status"
            label="Civil Status"
            value={values.civil_status}
            error={state.errors.civil_status}
            options={CIVIL_STATUSES}
            emptyLabel="Select civil status"
            onChange={(event) => changeField("civil_status", event.target.value)}
          />
          {mode === "edit" && (
            <SelectField
              name="status"
              label="Record Status"
              value={values.status}
              error={state.errors.status}
              options={["Active", "Inactive"]}
              required
              onChange={(event) => changeField("status", event.target.value)}
            />
          )}
        </div>
      </Section>

      <Section
        title={mode === "create" ? "Contact & Identification" : "Contact & Address"}
        description={mode === "create"
          ? "Contact details and government health identification."
          : "Update contact and household information."}
      >
        <div className="resident-form-grid resident-form-grid--two">
          <Field
            name="contact_number"
            label="Contact Number"
            type="tel"
            maxLength={11}
            inputMode="numeric"
            autoComplete="tel"
            placeholder="09171234567"
            title="Enter an 11-digit mobile number starting with 09."
            required={isHead}
            disabled={!isHead}
            {...field("contact_number")}
          />
          {!isHead && (
            <small className="resident-form-hint">
              {mode === "create"
                ? "Family members use the household head's contact number."
                : "Uses the household head's contact number."}
            </small>
          )}
          <Field
            name="email"
            label="Email Address"
            type="email"
            maxLength={255}
            autoComplete="email"
            placeholder={mode === "create" ? "resident@example.com" : undefined}
            {...field("email")}
          />
          {mode === "create" && (
            <>
              <Field
                name="philhealth_number"
                label="PhilHealth Number"
                inputMode="numeric"
                pattern="[0-9]*"
                title="Use digits only."
                maxLength={50}
                placeholder="Enter PhilHealth number"
                {...field("philhealth_number")}
              />
              <SelectField
                name="status"
                label="Status"
                value={values.status}
                error={state.errors.status}
                options={["Active", "Inactive"]}
                required
                onChange={(event) => changeField("status", event.target.value)}
              />
            </>
          )}
        </div>
      </Section>

      {mode === "edit" && (
        <Section
          title="Health Identification"
          description="Update health identification information."
        >
          <div className="resident-form-grid resident-form-grid--two">
            <Field
              name="philhealth_number"
              label="PhilHealth Number"
              inputMode="numeric"
              pattern="[0-9]*"
              title="Use digits only."
              maxLength={100}
              {...field("philhealth_number")}
            />
          </div>
        </Section>
      )}

      <Section
        title="Address"
        description="Current residential address of the resident."
      >
        <input type="hidden" name="household_address" value="" />
        <div className="resident-form-grid resident-form-grid--four">
          <SelectField
            name="purok"
            label="Purok"
            value={values.purok}
            error={state.errors.purok}
            options={PUROKS}
            emptyLabel="Select Purok"
            required
            onChange={(event) => changeField("purok", event.target.value)}
          />
          <label className="resident-form-field">
            <span>Barangay</span>
            <input value="Esperanza" readOnly aria-label="Barangay: Esperanza (fixed locality)" />
          </label>
          <label className="resident-form-field">
            <span>Municipality</span>
            <input value="Pilar" readOnly aria-label="Municipality: Pilar (fixed locality)" />
          </label>
          <label className="resident-form-field">
            <span>Province</span>
            <input value="Sorsogon" readOnly aria-label="Province: Sorsogon (fixed locality)" />
          </label>
        </div>
      </Section>

      <div className="resident-form-actions">
        <Link href="/residents" className="resident-button resident-button--secondary">Cancel</Link>
        <button type="submit" className="resident-button resident-button--primary" disabled={pending}>
          {pending ? "Saving..." : mode === "create" ? "Save Resident" : "Save Changes"}
        </button>
      </div>
    </form>
  );
}

function residentAge(birthDate: string, today: string): string {
  const birth = new Date(`${birthDate}T00:00:00.000Z`);
  const current = new Date(`${today}T00:00:00.000Z`);
  if (Number.isNaN(birth.getTime()) || birth > current) return "";
  let age = current.getUTCFullYear() - birth.getUTCFullYear();
  const beforeBirthday =
    current.getUTCMonth() < birth.getUTCMonth() ||
    (current.getUTCMonth() === birth.getUTCMonth() && current.getUTCDate() < birth.getUTCDate());
  if (beforeBirthday) age -= 1;
  return `${age} years`;
}
