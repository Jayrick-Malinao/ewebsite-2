"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { releaseStock } from "@/features/medical-inventory/actions";
import { validateStock, type StockField, type StockState, type StockValues } from "@/features/medical-inventory/validation";

type Stock = { id: number; medicine_name: string; expiry_date: string; quantity: number };
export default function StockOutForm({ available, expired, residents, releasedBy }: {
  available: Stock[]; expired: Stock[]; residents: { id: number; name: string }[]; releasedBy: string;
}) {
  const [state, action, pending] = useActionState(releaseStock, { errors: {}, message: "" } as StockState);
  const [values, setValues] = useState<StockValues>({ medical_inventory_id: "", resident_id: "", purpose: "", quantity: "", confirmation: "" });
  const [medicineSearch, setMedicineSearch] = useState("");
  const [residentSearch, setResidentSearch] = useState("");
  const [clientErrors, setClientErrors] = useState<StockState["errors"]>({});
  const errors = { ...state.errors, ...clientErrors };
  const set = (field: StockField, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setClientErrors((current) => ({ ...current, [field]: undefined }));
  };
  const error = (field: StockField) => errors[field] && <small className="resident-field-error" role="alert">{errors[field]}</small>;
  const stockLabel = (item: Stock) => `${item.medicine_name} — Expires ${item.expiry_date} — ${item.quantity} available (#${item.id})`;
  const residentLabel = (resident: { id: number; name: string }) => `${resident.name} — Resident #${resident.id}`;
  return <form className="visit-form" action={action} onSubmit={(event) => {
    const invalid = validateStock(values);
    setClientErrors(invalid);
    if (Object.keys(invalid).length) event.preventDefault();
  }}>
    {state.message && <p className="resident-alert resident-alert--error" role="alert">{state.message}</p>}
    <section className="resident-form-card"><div className="resident-form-card__heading"><span>S</span><div><h2>Stock Release</h2><p>Release unexpired medicine directly to a resident.</p></div></div><div className="resident-form-card__body visit-fields">
      <label className="resident-form-field visit-field-wide"><span>Search Medicine *</span><input list="stock-medicines" required value={medicineSearch} autoComplete="off" onChange={(event) => {
        const value = event.target.value; setMedicineSearch(value); const found = available.find((item) => stockLabel(item) === value); set("medical_inventory_id", found ? String(found.id) : "");
      }} /><input type="hidden" name="medical_inventory_id" value={values.medical_inventory_id} /><datalist id="stock-medicines">{available.map((item) => <option key={item.id} value={stockLabel(item)} />)}</datalist>{error("medical_inventory_id")}</label>
      <label className="resident-form-field visit-field-wide"><span>Search Resident *</span><input list="stock-residents" required value={residentSearch} autoComplete="off" onChange={(event) => {
        const value = event.target.value; setResidentSearch(value); const found = residents.find((resident) => residentLabel(resident) === value); set("resident_id", found ? String(found.id) : "");
      }} /><input type="hidden" name="resident_id" value={values.resident_id} /><datalist id="stock-residents">{residents.map((resident) => <option key={resident.id} value={residentLabel(resident)} />)}</datalist>{error("resident_id")}</label>
      <label className="resident-form-field"><span>Released By</span><input value={releasedBy} readOnly /></label>
      <label className="resident-form-field"><span>Release Quantity *</span><input type="number" name="quantity" min="1" max="4294967295" step="1" required value={values.quantity} onChange={(event) => set("quantity", event.target.value)} />{error("quantity")}</label>
      <label className="resident-form-field visit-field-wide"><span>Purpose *</span><textarea name="purpose" rows={3} maxLength={1000} required value={values.purpose} onChange={(event) => set("purpose", event.target.value)} />{error("purpose")}</label>
      <label className="visit-field-wide"><input type="checkbox" name="confirmation" value="yes" checked={values.confirmation === "yes"} onChange={(event) => set("confirmation", event.target.checked ? "yes" : "")} /> I confirm this medicine is being handed directly to the selected resident.{error("confirmation")}</label>
    </div></section>
    {expired.length > 0 && <section className="resident-form-card"><div className="resident-form-card__heading"><span>!</span><div><h2>Expired Stock</h2><p>Expired medicines cannot be released.</p></div></div><div className="resident-form-card__body">{expired.map((item) => <p key={item.id}>{item.medicine_name} — {item.expiry_date} — {item.quantity} units</p>)}</div></section>}
    <div className="visit-form-actions"><Link href="/medical-inventories" className="resident-button resident-button--secondary">Cancel</Link><button className="resident-button resident-button--primary" disabled={pending}>{pending ? "Releasing..." : "Release Stock"}</button></div>
  </form>;
}
