"use client";

import { useActionState, useState } from "react";
import { updatePassword, updateProfile } from "@/features/settings/actions";
import { readPassword, readProfile, validatePassword, validateProfile, type AccountState, type ProfileValues } from "@/features/settings/validation";

const initialState: AccountState = { errors: {}, message: "" };
function Notice({ state }: { state: AccountState }) {
  return state.message && <p className={`resident-alert ${state.success ? "resident-alert--success" : "resident-alert--error"}`} role={state.success ? "status" : "alert"}>{state.message}</p>;
}
export function ProfileForm({ initial }: { initial: ProfileValues }) {
  const [state, action, pending] = useActionState(updateProfile, initialState);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [values, setValues] = useState(initial);
  return <form className="resident-form-card" action={action} onSubmit={(event) => {
    const invalid = validateProfile(readProfile(new FormData(event.currentTarget)));
    setErrors(invalid);
    if (Object.keys(invalid).length) event.preventDefault();
  }}><div className="resident-form-card__heading"><span>A</span><div><h2>My Account</h2><p>Update your profile information.</p></div></div>
    <div className="resident-form-card__body visit-fields"><div className="visit-field-wide"><Notice state={state} /></div>
      {([["first_name", "First Name", true], ["middle_name", "Middle Name", false], ["last_name", "Last Name", true], ["email", "Email Address", true]] as const).map(([field, label, required]) =>
        <label className="resident-form-field" key={field}><span>{label}{required && " *"}</span><input type={field === "email" ? "email" : "text"} name={field} required={required} maxLength={255} value={values[field]} onChange={(event) => { setValues((current) => ({ ...current, [field]: event.target.value })); setErrors((current) => ({ ...current, [field]: "" })); }} />{(errors[field] ?? state.errors[field]) && <small className="resident-field-error" role="alert">{errors[field] ?? state.errors[field]}</small>}</label>)}
      <div className="visit-form-actions visit-field-wide"><button className="resident-button resident-button--primary" disabled={pending}>{pending ? "Saving..." : "Update Profile"}</button></div>
    </div>
  </form>;
}
export function PasswordForm() {
  const [state, action, pending] = useActionState(updatePassword, initialState);
  const [errors, setErrors] = useState<Record<string, string>>({});
  return <form className="resident-form-card" action={action} onSubmit={(event) => {
    const invalid = validatePassword(readPassword(new FormData(event.currentTarget)));
    setErrors(invalid);
    if (Object.keys(invalid).length) event.preventDefault();
  }}><div className="resident-form-card__heading"><span>P</span><div><h2>Change Password</h2><p>Keep your account secure.</p></div></div>
    <div className="resident-form-card__body visit-fields"><div className="visit-field-wide"><Notice state={state} /></div>
      {([["current_password", "Current Password", "current-password"], ["password", "New Password", "new-password"], ["password_confirmation", "Confirm New Password", "new-password"]] as const).map(([field, label, autocomplete]) =>
        <label className="resident-form-field visit-field-wide" key={field}><span>{label} *</span><input type="password" name={field} required autoComplete={autocomplete} />{(errors[field] || state.errors[field]) && <small className="resident-field-error" role="alert">{errors[field] || state.errors[field]}</small>}</label>)}
      <div className="visit-form-actions visit-field-wide"><button className="resident-button resident-button--primary" disabled={pending}>{pending ? "Saving..." : "Change Password"}</button></div>
    </div>
  </form>;
}
