"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Toast, ToastViewport } from "@/components/ui/Toast";
import { createStaff, updateStaff } from "@/features/users/actions";
import { validateStaff, type StaffField, type StaffState, type StaffValues } from "@/features/users/validation";

const FORM_ERROR_MESSAGE = "Please review and correct the form errors.";

export default function StaffForm({ mode, id, initial }: { mode: "create" | "edit"; id?: number; initial: StaffValues }) {
  const action = mode === "create" ? createStaff : updateStaff.bind(null, id ?? 0);
  const [state, formAction, pending] = useActionState(action, { errors: {}, message: "" } as StaffState);
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<StaffState["errors"]>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [clientFailure, setClientFailure] = useState<object | null>(null);
  const [dismissed, setDismissed] = useState<object | null>(null);
  const serverFailure = state.message ? state : null;
  const failure = clientFailure ?? serverFailure;
  const showToast = failure !== null && failure !== dismissed;
  const change = (field: StaffField, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };
  const error = (field: StaffField) => (errors[field] ?? state.errors[field]) && <small className="resident-field-error" role="alert">{errors[field] ?? state.errors[field]}</small>;

  return <>
    <form className="visit-form" action={formAction} onSubmit={(event) => {
      const invalid = validateStaff(values, mode);
      setErrors(invalid);
      if (Object.keys(invalid).length) {
        event.preventDefault();
        setClientFailure({});
      } else {
        setClientFailure(null);
      }
    }}>
      <section className="resident-form-card">
        <div className="resident-form-card__heading"><span>S</span><div><h2>Staff Account Information</h2><p>Enter the staff member&apos;s account details.</p></div></div>
        <div className="resident-form-card__body visit-fields">
          {([["first_name", "First Name", true], ["middle_name", "Middle Name", false], ["last_name", "Last Name", true]] as const).map(([field, label, required]) =>
            <label className="resident-form-field" key={field}><span>{label}{required && " *"}</span><input name={field} required={required} maxLength={255} value={values[field]} onChange={(event) => change(field, event.target.value)} />{error(field)}</label>)}
          <label className="resident-form-field"><span>Email Address *</span><input type="email" name="email" required maxLength={255} value={values.email} onChange={(event) => change("email", event.target.value)} />{error("email")}</label>
          <label className="resident-form-field"><span>Role *</span><select name="role" required value={values.role} onChange={(event) => change("role", event.target.value)}><option value="">Select a role</option><option>Health Worker</option><option>Official</option></select>{error("role")}</label>
          {([["password", "Password", showPassword, setShowPassword], ["password_confirmation", "Confirm Password", showConfirmation, setShowConfirmation]] as const).map(([field, label, shown, setShown]) =>
            <label className="resident-form-field" key={field}><span>{label}{mode === "create" && " *"}</span><span className="staff-password"><input type={shown ? "text" : "password"} name={field} autoComplete="new-password" required={mode === "create"} minLength={8} value={values[field]} onChange={(event) => change(field, event.target.value)} /><button type="button" onClick={() => setShown(!shown)} aria-label={`${shown ? "Hide" : "Show"} ${label.toLowerCase()}`}>{shown ? "Hide" : "Show"}</button></span>{error(field)}</label>)}
          {mode === "edit" && <p className="visit-date-note visit-field-wide">Leave the password fields blank to keep the current password.</p>}
        </div>
      </section>
      <div className="visit-form-actions"><Link href="/users" className="resident-button resident-button--secondary">Cancel</Link><button className="resident-button resident-button--primary" disabled={pending}>{pending ? "Saving..." : mode === "create" ? "Add Staff Account" : "Save Changes"}</button></div>
    </form>
    {showToast ? <ToastViewport>
           <Toast tone="error" message={FORM_ERROR_MESSAGE} duration={3000} onDismiss={() => { setDismissed(failure); setClientFailure(null); }} />
    </ToastViewport> : null}
  </>;
}