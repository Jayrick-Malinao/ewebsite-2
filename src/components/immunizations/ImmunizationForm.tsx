"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { createImmunization, updateImmunization } from "@/features/immunizations/actions";
import { validateImmunization, type ImmunizationField, type ImmunizationState, type ImmunizationValues } from "@/features/immunizations/validation";

export default function ImmunizationForm({ mode, id, today, initial, residents }: {
  mode: "create" | "edit"; id?: number; today: string; initial: ImmunizationValues; residents: { id: number; name: string }[];
}) {
  const action = mode === "create" ? createImmunization : updateImmunization.bind(null, id ?? 0);
  const [state, formAction, pending] = useActionState(action, { errors: {}, message: "" } as ImmunizationState);
  const [values, setValues] = useState(initial);
  const [clientErrors, setClientErrors] = useState<ImmunizationState["errors"]>({});
  const selected = residents.find((resident) => String(resident.id) === initial.resident_id);
  const [search, setSearch] = useState(selected ? `${selected.name} — Resident #${selected.id}` : "");
  const errors = { ...state.errors, ...clientErrors };
  const set = (field: ImmunizationField, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setClientErrors((current) => ({ ...current, [field]: undefined }));
  };
  const error = (field: ImmunizationField) => errors[field] && <small className="resident-field-error" role="alert">{errors[field]}</small>;
  return <form className="visit-form" action={formAction} onSubmit={(event) => {
    const invalid = validateImmunization(values, mode, today);
    setClientErrors(invalid);
    if (Object.keys(invalid).length) event.preventDefault();
  }}>
    {state.message && <p className="resident-alert resident-alert--error" role="alert">{state.message}</p>}
    <section className="resident-form-card">
      <div className="resident-form-card__heading"><span>R</span><div><h2>Resident Information</h2><p>Select the resident associated with this immunization.</p></div></div>
      <div className="resident-form-card__body visit-fields">
        <label className="resident-form-field visit-field-wide"><span>{mode === "create" ? "Search or select resident" : "Resident"} *</span>
          {mode === "create" ? <><input list="immunization-residents" value={search} required autoComplete="off" placeholder="Type a resident name" onChange={(event) => {
            const value = event.target.value;
            setSearch(value);
            const match = residents.find((resident) => `${resident.name} — Resident #${resident.id}` === value);
            set("resident_id", match ? String(match.id) : "");
          }} /><datalist id="immunization-residents">{residents.map((resident) => <option key={resident.id} value={`${resident.name} — Resident #${resident.id}`} />)}</datalist></>
            : <input value={selected?.name ?? ""} readOnly />}
          <input type="hidden" name="resident_id" value={values.resident_id} />{error("resident_id")}
        </label>
      </div>
    </section>
    <section className="resident-form-card">
      <div className="resident-form-card__heading"><span>V</span><div><h2>Vaccine Information</h2><p>Enter the vaccine and dose details.</p></div></div>
      <div className="resident-form-card__body visit-fields">
        {([["vaccine_name", "Vaccine Name", 255], ["vaccine_type", "Vaccine Type", 255], ["dose_number", "Dose Number", 100]] as const).map(([field, label, max]) =>
          <label className="resident-form-field" key={field}><span>{label}{field === "vaccine_name" && " *"}</span><input name={field} required={field === "vaccine_name"} maxLength={max} value={values[field]} onChange={(event) => set(field, event.target.value)} />{error(field)}</label>)}
        {mode === "create" ? <div className="visit-date-note"><strong>Date Administered</strong><p>The current date will be recorded automatically when saved.</p></div>
          : <label className="resident-form-field"><span>Date Administered *</span><input type="date" name="date_administered" max={today} required value={values.date_administered} onChange={(event) => set("date_administered", event.target.value)} />{error("date_administered")}</label>}
        <label className="resident-form-field"><span>Next Dose Date</span><input type="date" name="next_dose_date" min={mode === "create" ? today : values.date_administered} value={values.next_dose_date} onChange={(event) => set("next_dose_date", event.target.value)} />{error("next_dose_date")}</label>
        <label className="resident-form-field"><span>Batch Number</span><input name="batch_number" maxLength={255} value={values.batch_number} onChange={(event) => set("batch_number", event.target.value)} />{error("batch_number")}</label>
      </div>
    </section>
    <section className="resident-form-card">
      <div className="resident-form-card__heading"><span>A</span><div><h2>Administration Details</h2><p>Record the personnel, site, and other relevant notes.</p></div></div>
      <div className="resident-form-card__body visit-fields">
        {([["administered_by", "Administered By"], ["site_of_administration", "Site of Administration"]] as const).map(([field, label]) =>
          <label className="resident-form-field" key={field}><span>{label}</span><input name={field} maxLength={255} value={values[field]} onChange={(event) => set(field, event.target.value)} />{error(field)}</label>)}
        <label className="resident-form-field visit-field-wide"><span>Remarks</span><textarea name="remarks" rows={3} maxLength={5000} value={values.remarks} onChange={(event) => set("remarks", event.target.value)} />{error("remarks")}</label>
      </div>
    </section>
    <div className="visit-form-actions"><Link href="/immunizations" className="resident-button resident-button--secondary">Cancel</Link><button className="resident-button resident-button--primary" disabled={pending}>{pending ? "Saving..." : mode === "create" ? "Save Immunization" : "Save Changes"}</button></div>
  </form>;
}
