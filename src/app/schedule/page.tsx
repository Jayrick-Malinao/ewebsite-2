import { getCompletedEvents } from "@/features/schedule/completed";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import ResidentsHeader from "@/components/residents/ResidentsHeader";
import ScheduleCalendar from "@/components/schedule/ScheduleCalendar";
import { validCalendarMonth } from "@/features/schedule/calendar";
import { getSchedule } from "@/features/schedule/queries";
import { getEventProgress } from "@/features/schedule/progress";
import EventProgress from "@/components/schedule/EventProgress";
import { manilaToday } from "@/lib/dates";
import { homeForRole } from "@/lib/roles";
import { getSession } from "@/lib/session";
import "@/styles/health-visits.css";

export const metadata: Metadata = { title: "Schedule | Barangay Esperanza Health Center" };

export default async function SchedulePage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await getSession();
  if (!session) redirect("/login");
  if (!["System Administrator", "Official", "Health Worker"].includes(session.role)) redirect(homeForRole(session.role));
  const params = await searchParams;
  const rawMonth = typeof params.month === "string" ? params.month : "";
  const today = manilaToday();
  const month = validCalendarMonth(rawMonth) ? rawMonth : today.slice(0, 7);
  const { total, events, upcoming } = await getSchedule(month, today);
  const progress = await getEventProgress(today);
    const currentYear = Number(today.slice(0, 4));
    const progressYears = [currentYear, ...progress.map((row) => row.year)];
    const firstYear = Math.min(...progressYears);
    const lastYear = Math.max(...progressYears);
    const requestedYear = typeof params.progress === "string" ? Number(params.progress) : Number.NaN;
    const progressYear = Number.isInteger(requestedYear) && requestedYear >= firstYear && requestedYear <= lastYear ? requestedYear : currentYear;
    const previousYear = progressYear > firstYear ? progressYear - 1 : null;
    const nextYear = progressYear < lastYear ? progressYear + 1 : null;
  return <div className="resident-route pilot-admin">
    <ResidentsHeader name={session.name} role={session.role} title="Schedule" />
    <main className="resident-page">
      <div className="resident-page-heading households-heading">
        <div><p className="resident-eyebrow">Schedule Management</p><h2>Health Center Calendar</h2><p>Manage health programs, community activities, meetings, immunization schedules, and other important events.</p></div>
        <div className="schedule-heading-actions"><span className="households-count">{total.toLocaleString("en-PH")} {total === 1 ? "event" : "events"}</span><Link className="resident-button resident-button--primary" href="/schedule/create">+&nbsp; Add Event</Link></div>
      </div>
      {rawMonth && !validCalendarMonth(rawMonth) && <p className="resident-alert resident-alert--error" role="alert">The selected calendar month is invalid.</p>}
      <div className="schedule-stats">
        <article className="schedule-stat"><small>Total Events</small><strong>{total.toLocaleString("en-PH")}</strong><p>All scheduled activities</p></article>
        <article className="schedule-stat"><small>This Month</small><strong>{events.length}</strong><p>Events in this calendar month</p></article>
        <article className="schedule-stat"><small>Today</small><strong>{events.filter((event) => event.event_date === today).length}</strong><p>Events scheduled today</p></article>
        <article className="schedule-stat"><small>Upcoming</small><strong>{upcoming.length}</strong><p>Coming up next</p></article>
      </div>
      <ScheduleCalendar month={month} today={today} events={events} upcoming={upcoming} completed={await getCompletedEvents(today)} />
      <EventProgress rows={progress} year={progressYear} previousYear={previousYear} nextYear={nextYear} month={month} />
    </main>
  </div>;
}
