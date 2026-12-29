"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { createEvent, updateEvent } from "@/features/schedule/actions";
import { EVENT_TYPES, validateEvent, type EventField, type EventState, type EventValues } from "@/features/schedule/validation";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useConfirmGate } from "@/components/ui/useConfirmGate";

export default function EventForm({ mode, id, today, initial }: { mode: "create" | "edit"; id?: number; today: string; initial: EventValues }) {
  const action = mode === "create" ? createEvent : updateEvent.bind(null, id ?? 0);
  const [state, formAction, pending] = useActionState(action, { errors: {}, message: "" } as EventState);
  const [values, setValues] = useState(initial);
  const [clientErrors, setClientErrors] = useState<EventState["errors"]>({});
  const gate = useConfirmGate();
  const errors = { ...state.errors, ...clientErrors };
  const set = (field: EventField, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setClientErrors((current) => ({ ...current, [field]: undefined }));
  };
  const error = (field: EventField) => errors[field] && <small className="resident-field-error" role="alert">{errors[field]}</small>;
  return <>
    <form className="visit-form" ref={gate.formRef} action={formAction} onSubmit={(event) => {
      const invalid = validateEvent(values, today);
      setClientErrors(invalid);
      if (Object.keys(invalid).length) { event.preventDefault(); return; }
      gate.guard(event);
    }}>
      <input type="hidden" name="confirmed" defaultValue="" />
      {state.message && <p className="resident-alert resident-alert--error" role="alert">{state.message}</p>}
      <section className="resident-form-card"><div className="resident-form-card__heading"><span>E</span><div><h2>Event Information</h2><p>Enter details for the scheduled event.</p></div></div><div className="resident-form-card__body visit-fields">
        <label className="resident-form-field visit-field-wide"><span>Event Title *</span><input name="title" required maxLength={255} value={values.title} onChange={(event) => set("title", event.target.value)} />{error("title")}</label>
        <label className="resident-form-field"><span>Event Type *</span><select name="event_type" required value={values.event_type} onChange={(event) => set("event_type", event.target.value)}><option value="">Select event type</option>{EVENT_TYPES.map((type) => <option key={type}>{type}</option>)}</select>{error("event_type")}</label>
        <label className="resident-form-field"><span>Event Date *</span><input type="date" name="event_date" required min={today} value={values.event_date} onChange={(event) => set("event_date", event.target.value)} />{error("event_date")}</label>
        {([["start_time", "Start Time"], ["end_time", "End Time"]] as const).map(([field, label]) => <label className="resident-form-field" key={field}><span>{label}</span><input type="time" name={field} value={values[field]} onChange={(event) => set(field, event.target.value)} />{error(field)}</label>)}
        <label className="resident-form-field visit-field-wide"><span>Location</span><input name="location" maxLength={255} value={values.location} onChange={(event) => set("location", event.target.value)} />{error("location")}</label>
        <label className="resident-form-field visit-field-wide"><span>Description</span><textarea rows={4} maxLength={5000} name="description" value={values.description} onChange={(event) => set("description", event.target.value)} />{error("description")}</label>
      </div></section>
      <section className="resident-form-card"><div className="resident-form-card__heading"><span>N</span><div><h2>Event Notifications</h2><p>Saving notifies eligible users. Seven-day reminders depend on the existing Laravel scheduler running.</p></div></div></section>
      <div className="visit-form-actions"><Link href="/schedule" className="resident-button resident-button--secondary">Cancel</Link><button className="resident-button resident-button--primary" disabled={pending}>{pending ? "Saving..." : mode === "create" ? "Save Event" : "Save Changes"}</button></div>
    </form>
    <ConfirmDialog open={gate.asking} title="Save event" message="Saving this event sends a notification to all eligible system users. Continue?" confirmLabel="Continue" onCancel={gate.cancel} onConfirm={gate.proceed} />
  </>;
}
