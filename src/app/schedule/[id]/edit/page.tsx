import Link from "next/link";
import { notFound } from "next/navigation";
import EventForm from "@/components/schedule/EventForm";
import ResidentsHeader from "@/components/residents/ResidentsHeader";
import { requireHealthDirectoryAccess } from "@/features/health-directory/access";
import { getScheduleEvent } from "@/features/schedule/queries";
import { manilaToday } from "@/lib/dates";
import "@/styles/health-visits.css";

export default async function EditEventPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireHealthDirectoryAccess();
  const { id: raw } = await params;
  const id = Number(raw);
  if (!/^\d+$/.test(raw) || !Number.isSafeInteger(id) || id < 1) notFound();
  const event = await getScheduleEvent(id);
  if (!event) notFound();
  return <div className="resident-route pilot-admin"><ResidentsHeader name={session.name} role={session.role} title="Edit Event" /><main className="resident-page resident-page--form">
    <div className="resident-page-heading"><div><h2>Edit Event</h2><p>Update event details and notify system users.</p></div><Link href="/schedule" className="resident-button resident-button--secondary">Back to Schedule</Link></div>
    <EventForm mode="edit" id={id} today={manilaToday()} initial={{ title: event.title, event_type: event.event_type, event_date: event.event_date,
      start_time: event.start_time?.slice(0, 5) ?? "", end_time: event.end_time?.slice(0, 5) ?? "", location: event.location ?? "", description: event.description ?? "" }} />
  </main></div>;
}
