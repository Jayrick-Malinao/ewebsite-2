import type { Metadata } from "next";
import { redirect } from "next/navigation";
import ResidentsHeader from "@/components/residents/ResidentsHeader";
import AnnouncementPreviewForm from "@/components/announcements/AnnouncementPreviewForm";
import { activeAudienceResidents } from "@/features/announcements/audience-queries";
import { homeForRole } from "@/lib/roles";
import { getSession } from "@/lib/session";
import "@/styles/health-visits.css";

export const metadata: Metadata = { title: "New Announcement | Barangay Esperanza Health Center" };
export default async function CreateAnnouncementPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (!["System Administrator", "Official", "Health Worker"].includes(session.role)) redirect(homeForRole(session.role));
  const residents = (await activeAudienceResidents()).map((resident) => ({ id: resident.id, name: [resident.first_name, resident.middle_name, `${resident.last_name}${resident.suffix ? `, ${resident.suffix}` : ""}`].filter(Boolean).join(" ") }))
    .sort((a, b) => a.name.localeCompare(b.name));
  return <div className="resident-route pilot-admin"><ResidentsHeader name={session.name} role={session.role} title="New Announcement" category="Communication" /><main className="resident-page resident-page--form"><div className="resident-page-heading"><div><h2>Create Announcement</h2><p>Create health center updates and preview the target audience.</p></div></div><AnnouncementPreviewForm residents={residents} /></main></div>;
}
