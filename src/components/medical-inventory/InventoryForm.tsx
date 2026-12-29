"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { createInventory, updateInventory } from "@/features/medical-inventory/actions";
import { validateInventory, type InventoryField, type InventoryState, type InventoryValues } from "@/features/medical-inventory/validation";

export default function InventoryForm({ mode, id, today, initial }: { mode: "create" | "edit"; id?: number; today: string; initial: InventoryValues }) {
  const action = mode === "create" ? createInventory : updateInventory.bind(null, id ?? 0);
  const [state, formAction, pending] = useActionState(action, { errors: {}, message: "" } as InventoryState);
  const [values, setValues] = useState(initial);
  const [clientErrors, setClientErrors] = useState<InventoryState["errors"]>({});
  const errors = { ...state.errors, ...clientErrors };
  const set = (field: InventoryField, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setClientErrors((current) => ({ ...current, [field]: undefined }));
  };
  return <form className="visit-form" action={formAction} onSubmit={(event) => {
    const invalid = validateInventory(values, mode, today);
    setClientErrors(invalid);
    if (Object.keys(invalid).length) event.preventDefault();
  }}>
    {state.message && <p className="resident-alert resident-alert--error" role="alert">{state.message}</p>}
    <section className="resident-form-card"><div className="resident-form-card__heading"><span>M</span><div><h2>Medicine Information</h2><p>Enter the medicine, expiry date, and quantity.</p></div></div><div className="resident-form-card__body visit-fields">
      <label className="resident-form-field visit-field-wide"><span>Medicine Name *</span><input name="medicine_name" maxLength={255} required value={values.medicine_name} onChange={(event) => set("medicine_name", event.target.value)} />{errors.medicine_name && <small className="resident-field-error" role="alert">{errors.medicine_name}</small>}</label>
      <label className="resident-form-field"><span>Expiry Date *</span><input type="date" name="expiry_date" min={mode === "create" ? today : undefined} required value={values.expiry_date} onChange={(event) => set("expiry_date", event.target.value)} />{errors.expiry_date && <small className="resident-field-error" role="alert">{errors.expiry_date}</small>}</label>
      <label className="resident-form-field"><span>Quantity *</span><input type="number" name="quantity" min="0" max="4294967295" step="1" required value={values.quantity} onChange={(event) => set("quantity", event.target.value)} />{errors.quantity && <small className="resident-field-error" role="alert">{errors.quantity}</small>}</label>
    </div></section>
    <div className="visit-form-actions"><Link href="/medical-inventories" className="resident-button resident-button--secondary">Cancel</Link><button className="resident-button resident-button--primary" disabled={pending}>{pending ? "Saving..." : mode === "create" ? "Add Medicine" : "Save Changes"}</button></div>
  </form>;
}
