import { formatDateValue } from "@/lib/date-format";
import { getDateFormat } from "@/features/settings/date-format";
import Link from "next/link";
import { notFound } from "next/navigation";
import ResidentsHeader from "@/components/residents/ResidentsHeader";
import { requireHealthDirectoryAccess } from "@/features/health-directory/access";
import { getChildRecord } from "@/features/child-health/queries";
import { residentName } from "@/features/health-visits/queries";
import "@/styles/health-visits.css";

function Detail({ label, value }: { label: string; value: string }) {
  return <div className="resident-detail-item"><span>{label}</span><p>{value}</p></div>;
}
function dateLabel(value: string | null, format: string, withTime = false): string {
  return formatDateValue(value, format, withTime);
}
export default async function ChildHealthDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const dateFormat = await getDateFormat();
  const session = await requireHealthDirectoryAccess();
  const { id: raw } = await params;
  const id = Number(raw);
  if (!/^\d+$/.test(raw) || !Number.isSafeInteger(id) || id < 1) notFound();
  const record = await getChildRecord(id);
  if (!record) notFound();
  return <div className="resident-route pilot-admin"><ResidentsHeader name={session.name} role={session.role} title="Child Health Details" /><main className="resident-page resident-page--profile">
    <div className="resident-profile-heading"><div><h2>{residentName(record)}</h2><p>Resident #{record.resident_id}</p></div><div className="resident-profile-actions"><Link className="resident-button resident-button--secondary" href="/child-health">Back to Child Health</Link><Link className="resident-button resident-button--primary" href={`/child-health/${id}/edit`}>Edit Record</Link></div></div>
    <section className="resident-details-card visit-detail"><header><span>G</span><div><h3>Assessment &amp; Growth</h3></div></header><div className="resident-details-items">
      <Detail label="Assessment Date" value={dateLabel(record.assessment_date, dateFormat)} /><Detail label="Nutritional Status" value={record.nutritional_status || "Not recorded"} /><Detail label="Weight" value={record.weight_kg === null ? "Not recorded" : `${Number(record.weight_kg).toFixed(2)} kg`} /><Detail label="Height" value={record.height_cm === null ? "Not recorded" : `${Number(record.height_cm).toFixed(2)} cm`} />
    </div></section>
    <section className="resident-details-card visit-detail"><header><span>P</span><div><h3>Preventive Care</h3></div></header><div className="resident-details-items">
      <Detail label="Vitamin A" value={`${record.vitamin_a_status || "Not recorded"} · ${dateLabel(record.vitamin_a_date, dateFormat)}`} /><Detail label="Deworming" value={`${record.deworming_status || "Not recorded"} · ${dateLabel(record.deworming_date, dateFormat)}`} />
    </div></section>
    <section className="resident-details-card visit-detail"><header><span>H</span><div><h3>Health Assessment</h3></div></header><div className="resident-details-items">
      <Detail label="Developmental Milestones" value={record.developmental_milestones || "No details recorded."} /><Detail label="Health Assessment" value={record.health_assessment || "No health assessment recorded."} /><Detail label="Remarks" value={record.remarks || "No additional remarks."} />
    </div></section>
  </main></div>;
}
