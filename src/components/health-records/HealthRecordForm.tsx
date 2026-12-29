"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { createHealthRecord, updateHealthRecord } from "@/features/health-records/actions";
import { BLOOD_TYPES, validateRecord, type RecordField, type RecordState, type RecordValues } from "@/features/health-records/validation";

const relationships = ["Spouse", "Parent", "Child", "Sibling", "Relative", "Guardian", "Friend", "Other"];
const descriptions = [
  ["allergies", "Allergies"], ["chronic_conditions", "Chronic Conditions"], ["medical_history", "Medical History"],
  ["current_medications", "Current Medications"], ["disabilities", "Disabilities"], ["family_medical_history", "Family Medical History"],
] as const;

export default function HealthRecordForm({ mode, id, initial, residents }: {
  mode: "create" | "edit"; id?: number; initial: RecordValues; residents: { id: number; name: string }[];
}) {
  const action = mode === "create" ? createHealthRecord : updateHealthRecord.bind(null, id ?? 0);
  const [state, formAction, pending] = useActionState(action, { errors: {}, message: "" } as RecordState);
  const [values, setValues] = useState(initial);
  const [clientErrors, setClientErrors] = useState<RecordState["errors"]>({});
  const selected = residents.find((resident) => String(resident.id) === initial.resident_id);
  const [search, setSearch] = useState(selected ? `${selected.name} — Resident #${selected.id}` : "");
  const errors = { ...state.errors, ...clientErrors };
  const set = (field: RecordField, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setClientErrors((current) => ({ ...current, [field]: undefined }));
  };
  const error = (field: RecordField) => errors[field] && <small className="resident-field-error" role="alert">{errors[field]}</small>;

  return <form className="visit-form" action={formAction} onSubmit={(event) => {
    const invalid = validateRecord(values, mode);
    setClientErrors(invalid);
    if (Object.keys(invalid).length) event.preventDefault();
  }}>
    {state.message && <p className="resident-alert resident-alert--error" role="alert">{state.message}</p>}
    <section className="resident-form-card">
      <div className="resident-form-card__heading"><span>R</span><div><h2>Resident Information</h2><p>Select the resident associated with this health record.</p></div></div>
      <div className="resident-form-card__body visit-fields">
        <label className="resident-form-field visit-field-wide"><span>{mode === "create" ? "Search or select resident" : "Resident"} *</span>
          {mode === "create" ? <><input list="record-residents" value={search} required autoComplete="off" placeholder="Type a resident name" onChange={(event) => {
            const value = event.target.value;
            setSearch(value);
            const match = residents.find((resident) => `${resident.name} — Resident #${resident.id}` === value);
            set("resident_id", match ? String(match.id) : "");
          }} /><datalist id="record-residents">{residents.map((resident) => <option key={resident.id} value={`${resident.name} — Resident #${resident.id}`} />)}</datalist></>
            : <input value={selected?.name ?? ""} readOnly />}
          <input type="hidden" name="resident_id" value={values.resident_id} />{error("resident_id")}
        </label>
        <label className="resident-form-field"><span>Blood Type</span><select name="blood_type" value={values.blood_type} onChange={(event) => set("blood_type", event.target.value)}><option value="">Select blood type</option>{BLOOD_TYPES.map((type) => <option key={type}>{type}</option>)}</select>{error("blood_type")}</label>
      </div>
    </section>
    <section className="resident-form-card">
      <div className="resident-form-card__heading"><span>M</span><div><h2>Medical Information</h2><p>Record the resident&apos;s medical history and current health information.</p></div></div>
      <div className="resident-form-card__body visit-clinical">
        {descriptions.map(([field, label]) => <label className="resident-form-field" key={field}><span>{label}</span><textarea name={field} rows={3} maxLength={5000} value={values[field]} onChange={(event) => set(field, event.target.value)} />{error(field)}</label>)}
      </div>
    </section>
    <section className="resident-form-card">
      <div className="resident-form-card__heading"><span>E</span><div><h2>Emergency Contact</h2><p>Provide a contact person for emergencies.</p></div></div>
      <div className="resident-form-card__body visit-fields">
        {([["emergency_contact_first_name", "First Name"], ["emergency_contact_middle_name", "Middle Name"], ["emergency_contact_last_name", "Last Name"]] as const).map(([field, label]) =>
          <label className="resident-form-field" key={field}><span>{label}</span><input name={field} value={values[field]} maxLength={100} onChange={(event) => set(field, event.target.value)} />{error(field)}</label>)}
        <label className="resident-form-field"><span>Contact Number</span><input name="emergency_contact_number" value={values.emergency_contact_number} maxLength={13} placeholder="0918-7111-344" onChange={(event) => set("emergency_contact_number", event.target.value)} />{error("emergency_contact_number")}</label>
        <label className="resident-form-field"><span>Relationship</span><select name="emergency_contact_relationship" value={values.emergency_contact_relationship} onChange={(event) => set("emergency_contact_relationship", event.target.value)}><option value="">Select relationship</option>{relationships.map((value) => <option key={value}>{value}</option>)}{values.emergency_contact_relationship && !relationships.includes(values.emergency_contact_relationship) && <option>{values.emergency_contact_relationship}</option>}</select>{error("emergency_contact_relationship")}</label>
      </div>
    </section>
    <section className="resident-form-card"><div className="resident-form-card__heading"><span>N</span><div><h2>Additional Notes</h2><p>Other relevant health information.</p></div></div><div className="resident-form-card__body"><label className="resident-form-field"><span>Notes</span><textarea name="notes" rows={3} maxLength={5000} value={values.notes} onChange={(event) => set("notes", event.target.value)} />{error("notes")}</label></div></section>
    <div className="visit-form-actions"><Link href="/health-records" className="resident-button resident-button--secondary">Cancel</Link><button className="resident-button resident-button--primary" disabled={pending}>{pending ? "Saving..." : mode === "create" ? "Save Health Record" : "Save Changes"}</button></div>
  </form>;
}
