"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { createMaternalRecord, updateMaternalRecord } from "@/features/maternal-care/actions";
import { BIRTH_OUTCOMES, DELIVERY_TYPES, PREGNANCY_STATUSES, expectedDelivery, validateMaternal, type MaternalField, type MaternalState, type MaternalValues } from "@/features/maternal-care/validation";

export default function MaternalForm({ mode, id, today, initial, residents, pregnancyNumber }: {
  mode: "create" | "edit"; id?: number; today: string; initial: MaternalValues; residents: { id: number; name: string }[]; pregnancyNumber?: number | null;
}) {
  const action = mode === "create" ? createMaternalRecord : updateMaternalRecord.bind(null, id ?? 0);
  const [state, formAction, pending] = useActionState(action, { errors: {}, message: "" } as MaternalState);
  const [values, setValues] = useState(initial);
  const selected = residents.find((resident) => String(resident.id) === initial.resident_id);
  const [search, setSearch] = useState(selected ? `${selected.name} — Resident #${selected.id}` : "");
  const [clientErrors, setClientErrors] = useState<MaternalState["errors"]>({});
  const errors = { ...state.errors, ...clientErrors };
  const set = (field: MaternalField, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setClientErrors((current) => ({ ...current, [field]: undefined }));
  };
  const fieldError = (field: MaternalField) => errors[field] && <small className="resident-field-error" role="alert">{errors[field]}</small>;
  const select = (field: MaternalField, label: string, options: string[], required = false) => <label className="resident-form-field"><span>{label}{required && " *"}</span><select name={field} required={required} value={values[field]} onChange={(event) => set(field, event.target.value)}><option value="">Select {label.toLowerCase()}</option>{options.map((option) => <option key={option}>{option}</option>)}</select>{fieldError(field)}</label>;
  const date = (field: MaternalField, label: string) => <label className="resident-form-field"><span>{label}</span><input type="date" name={field} max={field === "expected_delivery_date" ? undefined : today} value={values[field]} onChange={(event) => {
    const value = event.target.value;
    set(field, value);
    if (mode === "create" && field === "last_menstrual_period") set("expected_delivery_date", expectedDelivery(value));
  }} />{fieldError(field)}</label>;
  return <form className="visit-form" action={formAction} onSubmit={(event) => {
    const invalid = validateMaternal(values, today);
    setClientErrors(invalid);
    if (Object.keys(invalid).length) event.preventDefault();
  }}>
    {state.message && <p className="resident-alert resident-alert--error" role="alert">{state.message}</p>}
    <section className="resident-form-card"><div className="resident-form-card__heading"><span>R</span><div><h2>Resident Information</h2><p>Select the resident receiving maternal care.</p></div></div><div className="resident-form-card__body visit-fields">
      <label className="resident-form-field visit-field-wide"><span>{mode === "create" ? "Search or select resident" : "Resident"} *</span>
        {mode === "create" ? <><input list="maternal-residents" value={search} required autoComplete="off" placeholder="Type a resident name" onChange={(event) => {
          const value = event.target.value;
          setSearch(value);
          const match = residents.find((resident) => `${resident.name} — Resident #${resident.id}` === value);
          set("resident_id", match ? String(match.id) : "");
        }} /><datalist id="maternal-residents">{residents.map((resident) => <option key={resident.id} value={`${resident.name} — Resident #${resident.id}`} />)}</datalist></> : <input value={search} readOnly />}
        <input type="hidden" name="resident_id" value={values.resident_id} />{fieldError("resident_id")}
      </label>
      {mode === "create" && <p className="visit-field-wide">Maternal care records are intended for female residents. Verify the selected resident before saving.</p>}
    </div></section>
    <section className="resident-form-card"><div className="resident-form-card__heading"><span>P</span><div><h2>Pregnancy Information</h2><p>Record pregnancy status and important pregnancy dates.</p></div></div><div className="resident-form-card__body visit-fields">
      <div className="visit-date-note"><strong>Pregnancy Number</strong><p>{mode === "create" ? "Automatically assigned after saving." : `Pregnancy #${pregnancyNumber ?? "—"} — automatically assigned and cannot be changed.`}</p></div>
      {select("pregnancy_status", "Pregnancy Status", PREGNANCY_STATUSES, true)}
      {date("last_menstrual_period", "Last Menstrual Period")}{date("expected_delivery_date", "Expected Delivery Date")}
    </div></section>
    <section className="resident-form-card"><div className="resident-form-card__heading"><span>P</span><div><h2>Prenatal Care</h2><p>Document prenatal visit dates and visit frequency.</p></div></div><div className="resident-form-card__body visit-fields">
      {date("last_prenatal_visit", "Last Prenatal Visit")}
      <label className="resident-form-field"><span>Prenatal Visit Count *</span><input type="number" min="0" max="4294967295" step="1" required name="prenatal_visit_count" value={values.prenatal_visit_count} onChange={(event) => set("prenatal_visit_count", event.target.value)} />{fieldError("prenatal_visit_count")}</label>
    </div></section>
    <section className="resident-form-card"><div className="resident-form-card__heading"><span>D</span><div><h2>Delivery Information</h2><p>Complete these details when delivery information becomes available.</p></div></div><div className="resident-form-card__body visit-fields">
      {date("actual_delivery_date", "Actual Delivery Date")}{select("delivery_type", "Delivery Type", DELIVERY_TYPES)}
      <label className="resident-form-field"><span>Place of Delivery</span><input name="place_of_delivery" maxLength={255} value={values.place_of_delivery} onChange={(event) => set("place_of_delivery", event.target.value)} />{fieldError("place_of_delivery")}</label>
      {select("birth_outcome", "Birth Outcome", BIRTH_OUTCOMES)}
    </div></section>
    <section className="resident-form-card"><div className="resident-form-card__heading"><span>C</span><div><h2>Clinical Information</h2><p>Record risk factors and additional information.</p></div></div><div className="resident-form-card__body visit-clinical">
      {([["pregnancy_risk_factors", "Pregnancy Risk Factors"], ["medical_conditions", "Medical Conditions"], ["medications", "Medications"], ["remarks", "Remarks"]] as const).map(([field, label]) => <label className="resident-form-field" key={field}><span>{label}</span><textarea rows={3} name={field} maxLength={5000} value={values[field]} onChange={(event) => set(field, event.target.value)} />{fieldError(field)}</label>)}
    </div></section>
    <div className="visit-form-actions"><Link href="/maternal-care" className="resident-button resident-button--secondary">Cancel</Link><button className="resident-button resident-button--primary" disabled={pending}>{pending ? "Saving..." : mode === "create" ? "Save Maternal Record" : "Save Changes"}</button></div>
  </form>;
}
