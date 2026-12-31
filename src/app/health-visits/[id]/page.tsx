import { formatDateValue } from "@/lib/date-format";
import { getDateFormat } from "@/features/settings/date-format";
import Link from "next/link";
import { notFound } from "next/navigation";
import ResidentsHeader from "@/components/residents/ResidentsHeader";
import { requireHealthDirectoryAccess } from "@/features/health-directory/access";
import { getHealthVisit, residentName } from "@/features/health-visits/queries";
import "@/styles/health-visits.css";

function dateLabel(value: string | null, format: string, withTime = false): string {
  return formatDateValue(value, format, withTime);
}

function Detail({ label, value }: { label: string; value: string }) {
  return <div className="resident-detail-item"><span>{label}</span><p>{value}</p></div>;
}

export default async function HealthVisitDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const dateFormat = await getDateFormat();
  const session = await requireHealthDirectoryAccess();
  const { id: raw } = await params;
  const id = Number(raw);
  if (!/^\d+$/.test(raw) || !Number.isSafeInteger(id) || id < 1) notFound();
  const visit = await getHealthVisit(id);
  if (!visit) notFound();
  return <div className="resident-route pilot-admin"><ResidentsHeader name={session.name} role={session.role} title="Health Visit Details" /><main className="resident-page resident-page--profile">
    <div className="resident-profile-heading"><div><h2>{residentName(visit)}</h2><p>Visit Record #{id}</p></div><div className="resident-profile-actions"><Link className="resident-button resident-button--secondary" href="/health-visits">Back to Health Visits</Link><Link className="resident-button resident-button--primary" href={`/health-visits/${id}/edit`}>Edit Visit</Link></div></div>
    <section className="resident-details-card visit-detail"><header><span>R</span><div><h3>Resident Information</h3><p>Resident associated with this health visit.</p></div></header><div className="resident-details-items">
      <Detail label="Full Name" value={residentName(visit)} /><Detail label="Resident ID" value={`#${visit.resident_id}`} /><Detail label="Birth Date" value={dateLabel(visit.birth_date, dateFormat)} /><Detail label="Gender" value={visit.gender} />
    </div></section>
    <section className="resident-details-card visit-detail"><header><span>V</span><div><h3>Visit Information</h3><p>Basic details about the consultation.</p></div></header><div className="resident-details-items">
      <Detail label="Visit Date" value={dateLabel(visit.visit_date, dateFormat, true)} /><Detail label="Visit Type" value={visit.visit_type || "Not specified"} /><Detail label="Attended By" value={visit.attended_by || "Not specified"} /><Detail label="Recorded" value={dateLabel(visit.created_at, dateFormat, true)} />
    </div></section>
    <section className="resident-details-card visit-detail"><header><span>C</span><div><h3>Clinical Information</h3><p>Clinical notes and care provided during the visit.</p></div></header><div className="resident-details-items">
      <Detail label="Chief Complaint" value={visit.chief_complaint || "No chief complaint recorded."} /><Detail label="Assessment" value={visit.assessment || "No assessment recorded."} /><Detail label="Treatment / Intervention" value={visit.treatment || "No treatment recorded."} /><Detail label="Remarks" value={visit.remarks || "No remarks recorded."} />
    </div></section>
  </main></div>;
}
