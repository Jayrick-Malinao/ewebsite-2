import Link from "next/link";
import EventForm from "@/components/schedule/EventForm";
import ResidentsHeader from "@/components/residents/ResidentsHeader";
import { requireHealthDirectoryAccess } from "@/features/health-directory/access";
import { emptyEventValues } from "@/features/schedule/validation";
import { manilaToday } from "@/lib/dates";
import "@/styles/health-visits.css";

export default async function CreateEventPage() {
  const session = await requireHealthDirectoryAccess();
  return <div className="resident-route pilot-admin"><ResidentsHeader name={session.name} role={session.role} title="Add Event" /><main className="resident-page resident-page--form">
    <div className="resident-page-heading"><div><h2>Add Event</h2><p>Schedule a health center activity or event.</p></div><Link href="/schedule" className="resident-button resident-button--secondary">Back to Schedule</Link></div>
    <EventForm mode="create" today={manilaToday()} initial={emptyEventValues()} />
  </main></div>;
}
