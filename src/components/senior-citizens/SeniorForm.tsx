"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { createSenior } from "@/features/senior-citizens/actions";
import { BLOOD_TYPES, emptySeniorValues, validateSenior, type SeniorField, type SeniorState } from "@/features/senior-citizens/validation";

export default function SeniorForm({ today, residents }: { today: string; residents: { id: number; name: string }[] }) {
  const [state, action, pending] = useActionState(createSenior, { errors: {}, message: "" } as SeniorState);
  const [values, setValues] = useState(emptySeniorValues);
  const [search, setSearch] = useState("");
  const [clientErrors, setClientErrors] = useState<SeniorState["errors"]>({});
  const errors = { ...state.errors, ...clientErrors };
  const set = (field: SeniorField, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setClientErrors((current) => ({ ...current, [field]: undefined }));
  };
  const error = (field: SeniorField) => errors[field] && <small className="resident-field-error" role="alert">{errors[field]}</small>;
  return <form className="visit-form" action={action} onSubmit={(event) => {
    const invalid = validateSenior(values); setClientErrors(invalid);
    if (Object.keys(invalid).length) event.preventDefault();
  }}>
    {state.message && <p className="resident-alert resident-alert--error" role="alert">{state.message}</p>}
    <section className="resident-form-card"><div className="resident-form-card__heading"><span>R</span><div><h2>Resident Information</h2><p>Select an existing resident who is 60 years old or older.</p></div></div><div className="resident-form-card__body visit-fields">
      <label className="resident-form-field visit-field-wide"><span>Search Resident *</span><input list="senior-residents" value={search} required autoComplete="off" placeholder="Type a senior resident name" onChange={(event) => {
        const value = event.target.value; setSearch(value);
        const found = residents.find((resident) => `${resident.name} — Resident #${resident.id}` === value);
        set("resident_id", found ? String(found.id) : "");
      }} /><input type="hidden" name="resident_id" value={values.resident_id} /><datalist id="senior-residents">{residents.map((resident) => <option key={resident.id} value={`${resident.name} — Resident #${resident.id}`} />)}</datalist>{error("resident_id")}<small>Only residents aged 60 or older without an existing record are listed.</small></label>
    </div></section>
    <section className="resident-form-card"><div className="resident-form-card__heading"><span>S</span><div><h2>Senior Citizen Status</h2><p>Record current registration status and classification.</p></div></div><div className="resident-form-card__body visit-fields">
      <label className="resident-form-field"><span>Senior Status *</span><select name="senior_status" required value={values.senior_status} onChange={(event) => set("senior_status", event.target.value)}><option value="">Select senior status</option><option>Active</option><option>Inactive</option></select>{error("senior_status")}</label>
      <label className="resident-form-field"><span>Classification</span><input name="classification" maxLength={100} value={values.classification} onChange={(event) => set("classification", event.target.value)} />{error("classification")}</label>
    </div></section>
    <section className="resident-form-card"><div className="resident-form-card__heading"><span>I</span><div><h2>Senior Citizen Registration</h2><p>Senior identification and registration date.</p></div></div><div className="resident-form-card__body visit-fields">
      <label className="resident-form-field"><span>Senior ID</span><input name="osca_id_number" maxLength={100} value={values.osca_id_number} onChange={(event) => set("osca_id_number", event.target.value)} />{error("osca_id_number")}</label>
      <label className="resident-form-field"><span>Registration Date</span><input type="date" value={today} readOnly /></label>
      <label className="resident-form-field"><span>Blood Type</span><select name="blood_type" value={values.blood_type} onChange={(event) => set("blood_type", event.target.value)}><option value="">Select blood type</option>{BLOOD_TYPES.map((type) => <option key={type}>{type}</option>)}</select>{error("blood_type")}</label>
    </div></section>
    <section className="resident-form-card"><div className="resident-form-card__heading"><span>H</span><div><h2>Health Information</h2><p>Medical conditions and maintenance medications.</p></div></div><div className="resident-form-card__body visit-clinical">
      {([["medical_conditions", "Medical Conditions"], ["maintenance_medications", "Maintenance Medications"], ["disabilities", "Disabilities"]] as const).map(([field, label]) => <label className="resident-form-field" key={field}><span>{label}</span><textarea rows={3} name={field} value={values[field]} onChange={(event) => set(field, event.target.value)} />{error(field)}</label>)}
    </div></section>
    <div className="visit-form-actions"><Link href="/senior-citizens" className="resident-button resident-button--secondary">Cancel</Link><button className="resident-button resident-button--primary" disabled={pending}>{pending ? "Saving..." : "Save Senior Citizen"}</button></div>
  </form>;
}
