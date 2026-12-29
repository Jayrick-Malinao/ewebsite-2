"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { previewAudience } from "@/features/announcements/audience-actions";
import { audienceError, audienceKey, type PreviewState } from "@/features/announcements/audience";

type Resident = { id: number; name: string };
export default function AnnouncementPreviewForm({ residents }: { residents: Resident[] }) {
  const [state, action, pending] = useActionState(previewAudience, { error: "" } as PreviewState);
  const [target, setTarget] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [minAge, setMinAge] = useState("");
  const [maxAge, setMaxAge] = useState("");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [priority, setPriority] = useState("Normal");
  const [error, setError] = useState("");
  const matching = residents.filter((resident) => `${resident.name} ${resident.id}`.toLowerCase().includes(query.trim().toLowerCase()));
  const currentKey = audienceKey({ target, ids: selected, minAge, maxAge });
  return <form className="visit-form" action={action} onSubmit={(event) => {
    const invalid = audienceError({ target, ids: selected, minAge, maxAge });
    setError(invalid);
    if (invalid) event.preventDefault();
  }}>
    <p className="households-notice" role="status">Recipient preview is available. Publishing and SMS delivery are not available yet; no announcement or message will be sent.</p>
    <section className="resident-form-card"><div className="resident-form-card__heading"><span>A</span><div><h2>Announcement Details</h2><p>Enter the health center update.</p></div></div><div className="resident-form-card__body visit-fields">
      <label className="resident-form-field visit-field-wide"><span>Announcement Title *</span><input name="title" maxLength={255} value={title} onChange={(event) => setTitle(event.target.value)} /></label>
      <label className="resident-form-field visit-field-wide"><span>Message *</span><textarea name="message" rows={5} maxLength={5000} value={message} onChange={(event) => setMessage(event.target.value)} /></label>
      <label className="resident-form-field"><span>Priority *</span><select name="priority" value={priority} onChange={(event) => setPriority(event.target.value)}><option>Normal</option><option>Important</option><option>Urgent</option></select></label>
    </div></section>
    <section className="resident-form-card"><div className="resident-form-card__heading"><span>T</span><div><h2>Target Audience</h2><p>Select who should receive this announcement.</p></div></div><div className="resident-form-card__body visit-fields">
      <label className="resident-form-field visit-field-wide"><span>Target Audience *</span><select name="target_type" value={target} onChange={(event) => { setTarget(event.target.value); setError(""); }}><option value="">Select a target audience</option><option value="specific">Specific Residents</option><option value="senior">Senior Citizens</option><option value="children">Children</option><option value="maternal_care">Maternal Care</option><option value="immunization">Immunization</option><option value="general">General / All Active Residents</option><option value="age_bracket">Custom Age Bracket</option></select></label>
      {target === "specific" && <div className="visit-field-wide"><label className="resident-form-field"><span>Search active residents</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by resident name or ID" /></label><div className="announcement-resident-options">{matching.map((resident) => <label key={resident.id}><input type="checkbox" name="resident_ids" value={resident.id} checked={selected.includes(String(resident.id))} onChange={(event) => { const checked = event.target.checked; setSelected((current) => checked ? [...current, String(resident.id)] : current.filter((id) => id !== String(resident.id))); setError(""); }} /> {resident.name} <small>Resident #{resident.id}</small></label>)}</div>{selected.filter((id) => !matching.some((resident) => String(resident.id) === id)).map((id) => <input type="hidden" name="resident_ids" value={id} key={id} />)}</div>}
      {target === "children" && <p className="visit-date-note visit-field-wide">Children target range: 0–5 years, based on recorded birth date.</p>}
      {target === "age_bracket" && <><label className="resident-form-field"><span>Minimum Age *</span><input type="number" name="min_age" min={0} max={255} value={minAge} onChange={(event) => { setMinAge(event.target.value); setError(""); }} /></label><label className="resident-form-field"><span>Maximum Age *</span><input type="number" name="max_age" min={0} max={255} value={maxAge} onChange={(event) => { setMaxAge(event.target.value); setError(""); }} /></label></>}
      <div className="visit-field-wide"><button className="resident-button resident-button--secondary" type="submit" disabled={pending}>{pending ? "Calculating..." : "Preview Recipients"}</button></div>
      {(error || (!pending && state.key === currentKey && state.error)) && <p className="resident-field-error visit-field-wide" role="alert">{error || state.error}</p>}
      {!pending && state.key === currentKey && state.preview && <div className="announcement-preview visit-field-wide" aria-live="polite"><strong>Recipient Preview</strong><p>{state.preview.residents.length} eligible residents; {state.preview.recipients.length} valid SMS recipients; {state.preview.households} affected households.</p><h3>Eligible residents</h3><ul>{state.preview.residents.map((name, index) => <li key={`${name}-${index}`}>{name}</li>)}</ul><h3>SMS recipients</h3><ul>{state.preview.recipients.map((name, index) => <li key={`${name}-${index}`}>{name}</li>)}</ul>{!state.preview.recipients.length && <p>No eligible recipients with valid Philippine mobile numbers were found.</p>}</div>}
    </div></section>
    <div className="visit-form-actions"><Link href="/announcements" className="resident-button resident-button--secondary">Cancel</Link><button type="button" className="resident-button resident-button--primary" disabled title="Publishing is not available yet">Publish Announcement</button></div>
  </form>;
}
