"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { createChildRecord, updateChildRecord } from "@/features/child-health/actions";
import { BREASTFEEDING, NUTRITION, PREVENTION, validateChild, type ChildField, type ChildState, type ChildValues } from "@/features/child-health/validation";

export default function ChildHealthForm({ mode, id, today, initial, residents }: {
  mode: "create" | "edit"; id?: number; today: string; initial: ChildValues; residents: { id: number; name: string }[];
}) {
  const action = mode === "create" ? createChildRecord : updateChildRecord.bind(null, id ?? 0);
  const [state, formAction, pending] = useActionState(action, { errors: {}, message: "" } as ChildState);
  const [values, setValues] = useState(initial);
  const [clientErrors, setClientErrors] = useState<ChildState["errors"]>({});
  const selected = residents.find((resident) => String(resident.id) === initial.resident_id);
  const errors = { ...state.errors, ...clientErrors };
  const set = (field: ChildField, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setClientErrors((current) => ({ ...current, [field]: undefined }));
  };
  const error = (field: ChildField) => errors[field] && <small className="resident-field-error" role="alert">{errors[field]}</small>;
  const select = (field: ChildField, label: string, options: string[]) => <label className="resident-form-field"><span>{label}</span><select name={field} value={values[field]} onChange={(event) => set(field, event.target.value)}><option value="">Select status</option>{options.map((option) => <option key={option}>{option}</option>)}</select>{error(field)}</label>;

  return <form className="visit-form" action={formAction} onSubmit={(event) => {
    const invalid = validateChild(values, today);
    setClientErrors(invalid);
    if (Object.keys(invalid).length) event.preventDefault();
  }}>
    {state.message && <p className="resident-alert resident-alert--error" role="alert">{state.message}</p>}
    <section className="resident-form-card"><div className="resident-form-card__heading"><span>C</span><div><h2>Child Information</h2><p>Select the child associated with this record.</p></div></div><div className="resident-form-card__body visit-fields">
      <label className="resident-form-field visit-field-wide"><span>Child *</span>{mode === "create" ? <select name="resident_id" required value={values.resident_id} onChange={(event) => set("resident_id", event.target.value)}><option value="">Select Child</option>{residents.map((resident) => <option value={resident.id} key={resident.id}>{resident.name}</option>)}</select> : <><input value={selected?.name ?? ""} readOnly /><input type="hidden" name="resident_id" value={values.resident_id} /></>}{error("resident_id")}</label>
    </div></section>
    <section className="resident-form-card"><div className="resident-form-card__heading"><span>G</span><div><h2>Assessment &amp; Growth</h2><p>Record assessment date and physical growth measurements.</p></div></div><div className="resident-form-card__body visit-fields">
      <label className="resident-form-field"><span>Assessment Date *</span><input type="date" name="assessment_date" required max={today} value={values.assessment_date} onChange={(event) => set("assessment_date", event.target.value)} />{error("assessment_date")}</label>
      {([["weight_kg", "Weight (kg)", 300], ["height_cm", "Height (cm)", 250]] as const).map(([field, label, max]) => <label className="resident-form-field" key={field}><span>{label}</span><input type="number" step="0.01" min="0" max={max} name={field} value={values[field]} onChange={(event) => set(field, event.target.value)} />{error(field)}</label>)}
    </div></section>
    <section className="resident-form-card"><div className="resident-form-card__heading"><span>N</span><div><h2>Nutrition &amp; Preventive Care</h2><p>Document nutritional condition and preventive care.</p></div></div><div className="resident-form-card__body visit-fields">
      {select("nutritional_status", "Nutritional Status", NUTRITION)}
      {select("breastfeeding_status", "Breastfeeding Status", mode === "create" ? BREASTFEEDING.filter((value) => value !== "Not Applicable") : BREASTFEEDING)}
      {mode === "edit" && <>
        {select("vitamin_a_status", "Vitamin A Status", PREVENTION)}
        <label className="resident-form-field"><span>Vitamin A Date</span><input type="date" max={today} name="vitamin_a_date" value={values.vitamin_a_date} onChange={(event) => set("vitamin_a_date", event.target.value)} />{error("vitamin_a_date")}</label>
        {select("deworming_status", "Deworming Status", PREVENTION)}
        <label className="resident-form-field"><span>Deworming Date</span><input type="date" max={today} name="deworming_date" value={values.deworming_date} onChange={(event) => set("deworming_date", event.target.value)} />{error("deworming_date")}</label>
      </>}
    </div></section>
    {mode === "edit" && <section className="resident-form-card"><div className="resident-form-card__heading"><span>H</span><div><h2>Health Assessment</h2><p>Record milestones and additional observations.</p></div></div><div className="resident-form-card__body visit-clinical">
      {([["developmental_milestones", "Developmental Milestones"], ["health_assessment", "Health Assessment"], ["remarks", "Remarks"]] as const).map(([field, label]) => <label className="resident-form-field" key={field}><span>{label}</span><textarea rows={3} name={field} maxLength={5000} value={values[field]} onChange={(event) => set(field, event.target.value)} />{error(field)}</label>)}
    </div></section>}
    <div className="visit-form-actions"><Link href="/child-health" className="resident-button resident-button--secondary">Cancel</Link><button className="resident-button resident-button--primary" disabled={pending}>{pending ? "Saving..." : mode === "create" ? "Save Child Health Record" : "Save Changes"}</button></div>
  </form>;
}
