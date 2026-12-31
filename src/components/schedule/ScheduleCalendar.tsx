"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { deleteEvent } from "@/features/schedule/actions";
import { calendarGrid, shiftCalendarMonth, validCalendarMonth } from "@/features/schedule/calendar";
import type { ScheduleEvent } from "@/features/schedule/types";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useConfirmGate } from "@/components/ui/useConfirmGate";

function dateLabel(value: string, options: Intl.DateTimeFormatOptions): string {
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) throw new Error("Invalid schedule date.");
  return new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...options }).format(date);
}

function timeLabel(value: string | null): string {
  if (!value) return "";
  const date = new Date(`2000-01-01T${value}+08:00`);
  if (Number.isNaN(date.getTime())) throw new Error("Invalid schedule time.");
  return new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Manila", hour: "numeric", minute: "2-digit" }).format(date);
}

const PH_FIXED_HOLIDAYS: Record<string, string> = {
  "01-01": "New Year's Day",
  "04-09": "Araw ng Kagitingan",
  "05-01": "Labor Day",
  "06-12": "Independence Day",
  "08-21": "Ninoy Aquino Day",
  "11-01": "All Saints' Day",
  "11-02": "All Souls' Day",
  "11-30": "Bonifacio Day",
  "12-08": "Feast of the Immaculate Conception",
  "12-24": "Christmas Eve",
  "12-25": "Christmas Day",
  "12-30": "Rizal Day",
  "12-31": "Last Day of the Year",
};

export default function ScheduleCalendar({ month, today, events, upcoming, completed = [] }: {
  month: string; today: string; events: ScheduleEvent[]; upcoming: ScheduleEvent[]; completed?: ScheduleEvent[];
}) {
  const [selected, setSelected] = useState<ScheduleEvent | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const gate = useConfirmGate();
  const [view, setView] = useState<"upcoming" | "completed">("upcoming");
  const list = view === "upcoming" ? upcoming : completed;
  useEffect(() => {
    if (selected && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [selected]);
  const previous = shiftCalendarMonth(month, -1);
  const next = shiftCalendarMonth(month, 1);
  const title = dateLabel(`${month}-01`, { month: "long", year: "numeric" });

  const holidaysThisMonth = calendarGrid(month)
    .filter((day) => day.inMonth && PH_FIXED_HOLIDAYS[day.date.slice(5)])
    .map((day) => ({ date: day.date, name: PH_FIXED_HOLIDAYS[day.date.slice(5)] }));

  return <>
    <div className="schedule-grid">
      <section className="schedule-card">
        <div className="schedule-calendar-heading">
          <p className="resident-eyebrow">Calendar</p>
          <div className="schedule-month-bar">
            <h3>{title}</h3>
            <div className="schedule-month-row" role="group" aria-label="Calendar months">
              {validCalendarMonth(previous) && <Link href={`/schedule?month=${previous}`} aria-label="Previous month">‹</Link>}
              <Link className="schedule-today-link" href="/schedule">Today</Link>
              {validCalendarMonth(next) && <Link href={`/schedule?month=${next}`} aria-label="Next month">›</Link>}
            </div>
          </div>
        </div>
        <div className="schedule-weekdays">{["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => <span key={day}>{day}</span>)}</div>
        <div className="schedule-days">{calendarGrid(month).map((day) => {
          const dayEvents = day.inMonth ? events.filter((event) => event.event_date === day.date) : [];
          const status = dayEvents.some((event) => event.event_date >= today) ? "upcoming" : "completed";
          const number = Number(day.date.slice(-2));
          const holiday = day.inMonth ? PH_FIXED_HOLIDAYS[day.date.slice(5)] : undefined;
          return <div key={day.date} className={`schedule-day${day.inMonth ? "" : " is-other"}`}>
            {dayEvents.length > 0
              ? <button type="button" className={`schedule-day-number is-${status}${day.date === today ? " is-today" : ""}`} onClick={() => setSelected(dayEvents[0])} aria-label={`${dayEvents.length} event${dayEvents.length > 1 ? "s" : ""} on ${dateLabel(day.date, { month: "long", day: "numeric" })}`}>{number}</button>
              : <span className={day.date === today ? "is-today" : ""}>{number}</span>}
            {holiday && <i className="schedule-holiday-dot" title={holiday} aria-label={holiday} />}
          </div>;
        })}</div>
        {holidaysThisMonth.length > 0 && <ul className="schedule-holiday-list" aria-label="Philippine holidays this month">{holidaysThisMonth.map(({ date, name }) => <li key={date}><i className="schedule-holiday-dot" aria-hidden="true" /><strong>{dateLabel(date, { month: "short", day: "numeric" })}</strong><span>{name}</span></li>)}</ul>}
      </section>
      <section className="schedule-card schedule-upcoming">
        <div className="schedule-section-head">
          <div className="households-section-title"><span className="households-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M8 3v4M16 3v4M4 10h16" /></svg></span><div><h3>{view === "upcoming" ? "Upcoming Events" : "Completed Events"}</h3><p>{view === "upcoming" ? "Scheduled activities and health programs." : "Events whose date has already passed."}</p></div></div>
          <button type="button" className={`schedule-view-toggle is-${view}`} aria-pressed={view === "completed"} aria-label={view === "upcoming" ? "Show completed events" : "Show upcoming events"} title={view === "upcoming" ? "Show completed events" : "Show upcoming events"} onClick={() => setView(view === "upcoming" ? "completed" : "upcoming")}>{view === "upcoming" ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M8 12l3 3 5-6" /></svg> : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M8 3v4M16 3v4M4 10h16" /></svg>}</button>
        </div>
        {list.length ? <div>{list.map((event) => <article className={`schedule-upcoming-event${view === "completed" ? " is-completed" : ""}`} key={event.id}>
          <div className="schedule-date"><small>{dateLabel(event.event_date, { month: "short" })}</small><strong>{dateLabel(event.event_date, { day: "2-digit" })}</strong></div>
          <div><button type="button" onClick={() => setSelected(event)}>{event.title}</button><p>{event.event_type}</p><small>{timeLabel(event.start_time) || "All day"}{event.location ? ` · ${event.location}` : ""}</small></div>
        </article>)}</div> : view === "upcoming" ? <div className="schedule-empty"><span className="households-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M8 3v4M16 3v4M4 10h16" /></svg></span><h4>No upcoming events</h4><p>Add an event to start building the schedule.</p><Link className="resident-button resident-button--primary schedule-empty-add" href="/schedule/create">+&nbsp; Add Event</Link></div> : <div className="schedule-empty"><h4>No completed events yet</h4><p>Events appear here after their date has passed.</p></div>}
      </section>
    </div>
    <dialog ref={dialog} onClick={(event) => { if (event.target === dialog.current) dialog.current?.close(); }} onClose={() => setSelected(null)} className="schedule-dialog" aria-labelledby="schedule-dialog-title">
      {selected && <><div className="schedule-dialog-heading"><h3 id="schedule-dialog-title">{selected.title}</h3><button type="button" onClick={() => dialog.current?.close()} aria-label="Close event details">×</button></div>
        <dl><div><dt>Event type</dt><dd>{selected.event_type}</dd></div><div><dt>Date</dt><dd>{dateLabel(selected.event_date, { month: "long", day: "numeric", year: "numeric" })}</dd></div><div><dt>Time</dt><dd>{selected.start_time ? `${timeLabel(selected.start_time)}${selected.end_time ? ` – ${timeLabel(selected.end_time)}` : ""}` : "All day"}</dd></div><div><dt>Location</dt><dd>{selected.location || "—"}</dd></div><div><dt>Description</dt><dd>{selected.description || "—"}</dd></div></dl>
        <div className="visit-form-actions">
          <form ref={gate.formRef} action={deleteEvent} onSubmit={gate.guard}><input type="hidden" name="id" value={selected.id} /><input type="hidden" name="confirmed" defaultValue="" /><button className="resident-button resident-button--secondary" type="submit">Delete Event</button></form>
        </div>
        <button className="resident-button resident-button--secondary" type="button" onClick={() => dialog.current?.close()}>Close</button>
      </>}
    </dialog>
    <ConfirmDialog open={gate.asking} title="Delete event" message={`Permanently delete "${selected?.title ?? "this event"}" and notify all eligible system users?`} confirmLabel="Delete Event" danger onCancel={gate.cancel} onConfirm={gate.proceed} />
  </>;
}
