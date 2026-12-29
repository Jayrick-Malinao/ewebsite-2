"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { createHealthVisit, updateHealthVisit } from "@/features/health-visits/actions";
import { validateVisit, VISIT_TYPES, type VisitField, type VisitState, type VisitValues } from "@/features/health-visits/validation";

export default function HealthVisitForm({ mode, id, initial, residents }: {
  mode: "create" | "edit"; id?: number; initial: VisitValues; residents: { id: number; name: string }[];
}) {
  const action = mode === "create" ? createHealthVisit : updateHealthVisit.bind(null, id ?? 0);
  const [state, formAction, pending] = useActionState(action, { errors: {}, message: "" } as VisitState);
  const [values, setValues] = useState(initial);
  const [clientErrors, setClientErrors] = useState<VisitState["errors"]>({});
  const selected = residents.find((resident) => String(resident.id) === initial.resident_id);
  const [search, setSearch] = useState(selected ? `${selected.name} — Resident #${selected.id}` : "");
  const errors = { ...state.errors, ...clientErrors };
  const set = (field: VisitField, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setClientErrors((current) => ({ ...current, [field]: undefined }));
  };
  const fieldError = (field: VisitField) => errors[field] && <small className="resident-field-error" role="alert">{errors[field]}</small>;

  return <form action={formAction} className="visit-form" onSubmit={(event) => {
    const invalid = validateVisit(values, mode, new Date());
    setClientErrors(invalid);
    if (Object.keys(invalid).length) event.preventDefault();
  }}>
    {state.message && <p className="resident-alert resident-alert--error" role="alert">{state.message}</p>}
    <section className="resident-form-card">
      <div className="resident-form-card__heading"><span aria-hidden="true">V</span><div><h2>Visit Information</h2><p>Basic information about this health center visit.</p></div></div>
      <div className="resident-form-card__body visit-fields">
        <label className="resident-form-field visit-field-wide"><span>{mode === "create" ? "Search or select resident" : "Resident"} *</span>
          {mode === "create" ? <><input list="visit-residents" value={search} required autoComplete="off" placeholder="Type a resident name" onChange={(event) => {
            const value = event.target.value;
            setSearch(value);
            const match = residents.find((resident) => `${resident.name} — Resident #${resident.id}` === value);
            set("resident_id", match ? String(match.id) : "");
          }} /><input type="hidden" name="resident_id" value={values.resident_id} /><datalist id="visit-residents">{residents.map((resident) => <option key={resident.id} value={`${resident.name} — Resident #${resident.id}`} />)}</datalist></>
            : <select name="resident_id" required value={values.resident_id} onChange={(event) => set("resident_id", event.target.value)}><option value="">Select resident</option>{residents.map((resident) => <option key={resident.id} value={resident.id}>{resident.name} — Resident #{resident.id}</option>)}</select>}
          {fieldError("resident_id")}
        </label>
        {mode === "create" ? <div className="visit-date-note visit-field-wide"><strong>Visit Date &amp; Time</strong><p>The current date and time will be recorded automatically when this visit is saved.</p></div>
          : <label className="resident-form-field"><span>Visit Date &amp; Time *</span><input type="datetime-local" name="visit_date" required value={values.visit_date} onChange={(event) => set("visit_date", event.target.value)} />{fieldError("visit_date")}</label>}
        <label className="resident-form-field"><span>Visit Type</span><select name="visit_type" value={values.visit_type} onChange={(event) => set("visit_type", event.target.value)}><option value="">Select visit type</option>{VISIT_TYPES.map((type) => <option key={type}>{type}</option>)}</select>{fieldError("visit_type")}</label>
        <label className="resident-form-field visit-field-wide"><span>Attended By</span><input name="attended_by" maxLength={255} value={values.attended_by} placeholder="Name of health worker or attending personnel" onChange={(event) => set("attended_by", event.target.value)} />{fieldError("attended_by")}</label>
      </div>
    </section>
    <section className="resident-form-card">
      <div className="resident-form-card__heading"><span aria-hidden="true">C</span><div><h2>Clinical Information</h2><p>Record the patient&apos;s reported condition and care provided.</p></div></div>
      <div className="resident-form-card__body visit-clinical">
        {([
          ["chief_complaint", "Chief Complaint", "Describe the main reason for the visit..."],
          ["assessment", "Assessment", "Record the assessment, findings, or observations..."],
          ["treatment", "Treatment / Intervention", "Describe the treatment, medication, advice, or intervention provided..."],
          ["remarks", "Remarks", "Add any additional notes or follow-up instructions..."],
        ] as const).map(([field, label, placeholder]) => <label className="resident-form-field" key={field}><span>{label}</span><textarea name={field} rows={field === "remarks" ? 3 : 4} maxLength={5000} value={values[field]} placeholder={placeholder} onChange={(event) => set(field, event.target.value)} />{fieldError(field)}</label>)}
      </div>
    </section>
    <div className="visit-form-actions"><Link href="/health-visits" className="resident-button resident-button--secondary">Cancel</Link><button className="resident-button resident-button--primary" disabled={pending}>{pending ? "Saving..." : mode === "create" ? "Record Health Visit" : "Save Changes"}</button></div>
  </form>;
}
