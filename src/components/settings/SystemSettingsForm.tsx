"use client";

import { useActionState, useState } from "react";
import { updateSystemSettings } from "@/features/settings/actions";
import { readSettings, validateSettings, type SettingField, type SettingsState, type SettingValues } from "@/features/settings/system-validation";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useConfirmGate } from "@/components/ui/useConfirmGate";

const textFields: [SettingField, string, number, boolean][] = [
  ["health_center_name", "Health Center Name", 255, true], ["barangay", "Barangay", 100, true], ["municipality", "Municipality", 100, true], ["province", "Province", 100, true], ["contact_number", "Contact Number", 24, false], ["health_center_address", "Health Center Address", 500, true], ["email", "Email Address", 255, false],
];
const options: { field: SettingField; label: string; values: [string, string][] }[] = [
  { field: "timezone", label: "Timezone", values: [["Asia/Manila", "Asia/Manila (Philippines)"], ["Asia/Singapore", "Asia/Singapore"], ["Asia/Tokyo", "Asia/Tokyo"], ["Asia/Seoul", "Asia/Seoul"], ["Asia/Hong_Kong", "Asia/Hong Kong"], ["UTC", "UTC"]] },
  { field: "locale", label: "Locale", values: [["en", "English"], ["fil", "Filipino"]] },
  { field: "date_format", label: "Date Format", values: [["F d, Y", "October 06, 2026"], ["M d, Y", "Oct 06, 2026"], ["Y-m-d", "2026-10-06"], ["m/d/Y", "10/06/2026"], ["d/m/Y", "06/10/2026"]] },
  { field: "records_per_page", label: "Records Per Page", values: [10, 20, 30, 50, 100].map((n) => [String(n), `${n} records`]) },
];
export default function SystemSettingsForm({ initial, configured }: { initial: SettingValues; configured: boolean }) {
  const [state, action, pending] = useActionState(updateSystemSettings, { errors: {}, message: "" } as SettingsState);
  const [errors, setErrors] = useState<SettingsState["errors"]>({});
  const [values, setValues] = useState(initial);
  const gate = useConfirmGate();
  const change = (field: SettingField, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
  };
  const error = (field: SettingField) => (errors[field] ?? state.errors[field]) && <small className="resident-field-error" role="alert">{errors[field] ?? state.errors[field]}</small>;
  return <>
    <form className="visit-form" ref={gate.formRef} action={action} onSubmit={(event) => {
      const invalid = validateSettings(readSettings(new FormData(event.currentTarget)));
      setErrors(invalid);
      if (Object.keys(invalid).length) { event.preventDefault(); return; }
      gate.guard(event);
    }}>
      <input type="hidden" name="confirmed" defaultValue="" />
      {state.message && <p className={`resident-alert ${state.success ? "resident-alert--success" : "resident-alert--error"}`} role={state.success ? "status" : "alert"}>{state.message}</p>}
      {!configured && <p className="households-notice" role="alert">Saving is unavailable until the Laravel settings cache key is configured.</p>}
      <section className="resident-form-card"><div className="resident-form-card__heading"><span>H</span><div><h2>Health Center Information</h2><p>Health center details and contact information.</p></div></div><div className="resident-form-card__body visit-fields">
        {textFields.map(([field, label, max, required]) => <label className={`resident-form-field${field === "health_center_address" || field === "email" ? " visit-field-wide" : ""}`} key={field}><span>{label}{required && " *"}</span>{field === "health_center_address" ? <textarea name={field} maxLength={max} required={required} value={values[field]} onChange={(event) => change(field, event.target.value)} /> : <input name={field} type={field === "email" ? "email" : field === "contact_number" ? "tel" : "text"} maxLength={max} required={required} value={values[field]} onChange={(event) => change(field, event.target.value)} />}{error(field)}</label>)}
      </div></section>
      <section className="resident-form-card"><div className="resident-form-card__heading"><span>S</span><div><h2>System Preferences</h2><p>Configure regional formatting and general system behavior.</p></div></div><div className="resident-form-card__body visit-fields">
        {options.map(({ field, label, values: choices }) => <label className="resident-form-field" key={field}><span>{label} *</span><select name={field} required value={values[field]} onChange={(event) => change(field, event.target.value)}>{!choices.some(([value]) => value === values[field]) && <option value={values[field]}>{values[field]}</option>}{choices.map(([value, name]) => <option value={value} key={value}>{name}</option>)}</select>{error(field)}</label>)}
      </div></section>
      <section className="resident-form-card"><div className="resident-form-card__heading"><span>N</span><div><h2>Notification Settings</h2><p>Reminder preferences are saved, but the existing scheduler does not use them yet.</p></div></div><div className="resident-form-card__body visit-fields">
        <label className="resident-form-field"><span>Event Reminders</span><select name="event_reminders_enabled" value={values.event_reminders_enabled} onChange={(event) => change("event_reminders_enabled", event.target.value)}><option value="1">Enabled</option><option value="0">Disabled</option></select>{error("event_reminders_enabled")}</label>
        <label className="resident-form-field"><span>Event Reminder Days *</span><input name="event_reminder_days" type="number" min={1} max={30} required value={values.event_reminder_days} onChange={(event) => change("event_reminder_days", event.target.value)} />{error("event_reminder_days")}</label>
      </div></section>
      <div className="visit-form-actions"><button className="resident-button resident-button--primary" disabled={!configured || pending}>{pending ? "Saving..." : "Save Settings"}</button></div>
    </form>
    <ConfirmDialog open={gate.asking} title="Save system settings" message="Save these system settings for both applications? This updates multiple settings." confirmLabel="Save Settings" onCancel={gate.cancel} onConfirm={gate.proceed} />
  </>;
}
