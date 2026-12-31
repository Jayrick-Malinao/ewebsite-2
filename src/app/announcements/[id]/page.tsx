import { formatDateValue } from "@/lib/date-format";
import { getDateFormat } from "@/features/settings/date-format";
import Link from "next/link";
import { notFound } from "next/navigation";
import ResidentsHeader from "@/components/residents/ResidentsHeader";
import { requireHealthDirectoryAccess } from "@/features/health-directory/access";
import { getAnnouncement } from "@/features/announcements/queries";
import { smsStatus, targetLabel } from "@/features/announcements/display";
import "@/styles/health-visits.css";

export default async function AnnouncementDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireHealthDirectoryAccess();
  const { id: raw } = await params;
  const id = Number(raw);
  if (!/^\d+$/.test(raw) || !Number.isSafeInteger(id) || id < 1) notFound();
  const details = await getAnnouncement(id);
  if (!details) notFound();
  const { announcement, deliveries, recipients } = details;
  const dateFormat = await getDateFormat();
  let published = "Not published";
  if (announcement.published_at) {
    const date = new Date(`${announcement.published_at.replace(" ", "T")}+08:00`);
    if (Number.isNaN(date.getTime())) throw new Error("Invalid announcement publication date.");
    published = formatDateValue(announcement.published_at, dateFormat, true);
  }
  const ages = ["children", "age_bracket"].includes(announcement.target_type) && announcement.min_age !== null && announcement.max_age !== null
    ? ` (ages ${announcement.min_age}–${announcement.max_age})` : "";
  return <div className="resident-route pilot-admin"><ResidentsHeader name={session.name} role={session.role} title="Announcement Details" category="Communication" /><main className="resident-page resident-page--profile">
    <div className="resident-profile-heading"><div><p className="resident-eyebrow">Announcement Details</p><h2>{announcement.title}</h2><p>{announcement.status} · {announcement.priority} priority</p></div><Link href="/announcements" className="resident-button resident-button--secondary">Back to Announcements</Link></div>
    <section className="resident-details-card visit-detail"><header><span>A</span><div><h3>Message</h3></div></header><div className="resident-details-items">
      <div className="resident-detail-item resident-detail-item--wide"><p>{announcement.message}</p></div>
      <div className="resident-detail-item"><span>Audience</span><p>{targetLabel(announcement.target_type)}{ages}</p></div>
      <div className="resident-detail-item"><span>Recipients</span><p>{Number(announcement.recipients_count)} residents · {deliveries.length} SMS recipients</p></div>
      <div className="resident-detail-item"><span>Published</span><p>{published}</p></div>
      <div className="resident-detail-item"><span>Created By</span><p>{announcement.creator || "Unavailable"}</p></div>
      {deliveries.length > 0 && <div className="resident-detail-item"><span>SMS Status</span><p>{smsStatus(deliveries)}</p>{deliveries.some((delivery) => delivery.status === "Pending" || delivery.status === "Unknown" || (delivery.status === "Prepared" && delivery.queue_token !== null)) && <small>The original system may label pending or unconfirmed deliveries as sent.</small>}</div>}
      {announcement.target_type === "specific" && <div className="resident-detail-item resident-detail-item--wide"><span>Selected Residents</span><p>{recipients.join(", ") || "No recipients"}</p></div>}
    </div></section>
  </main></div>;
}
