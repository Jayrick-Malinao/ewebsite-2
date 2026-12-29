import { formatDateValue } from "@/lib/date-format";
import { getDateFormat } from "@/features/settings/date-format";
import Link from "next/link";
import { notFound } from "next/navigation";
import ResidentsHeader from "@/components/residents/ResidentsHeader";
import { requireHealthDirectoryAccess } from "@/features/health-directory/access";
import { getMaternalRecord } from "@/features/maternal-care/queries";
import { residentName } from "@/features/health-visits/queries";
import "@/styles/health-visits.css";

function Detail({ label, value }: { label: string; value: string }) {
  return <div className="resident-detail-item"><span>{label}</span><p>{value}</p></div>;
}
function dateLabel(value: string | null, format: string, withTime = false): string {
  return formatDateValue(value, format, withTime);
}
export default async function MaternalDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const dateFormat = await getDateFormat();
  const session = await requireHealthDirectoryAccess();
  const { id: raw } = await params;
  const id = Number(raw);
  if (!/^\d+$/.test(raw) || !Number.isSafeInteger(id) || id < 1) notFound();
  const record = await getMaternalRecord(id);
  if (!record) notFound();
  return <div className="resident-route pilot-admin"><ResidentsHeader name={session.name} role={session.role} title="Maternal Care Details" /><main className="resident-page resident-page--profile">
    <div className="resident-profile-heading"><div><h2>{residentName(record)}</h2><p>Pregnancy #{record.pregnancy_number ?? "—"}</p></div><div className="resident-profile-actions"><Link className="resident-button resident-button--secondary" href="/maternal-care">Back to Maternal Care</Link><Link className="resident-button resident-button--primary" href={`/maternal-care/${id}/edit`}>Edit Record</Link></div></div>
    <section className="resident-details-card visit-detail"><header><span>P</span><div><h3>Pregnancy &amp; Prenatal Care</h3></div></header><div className="resident-details-items">
      <Detail label="Pregnancy Status" value={record.pregnancy_status} /><Detail label="Prenatal Visits" value={String(record.prenatal_visit_count)} /><Detail label="Last Prenatal Visit" value={dateLabel(record.last_prenatal_visit, dateFormat)} />
      <Detail label="Last Menstrual Period" value={dateLabel(record.last_menstrual_period, dateFormat)} /><Detail label="Expected Delivery Date" value={dateLabel(record.expected_delivery_date, dateFormat)} /><Detail label="Actual Delivery Date" value={dateLabel(record.actual_delivery_date, dateFormat)} />
      <Detail label="Delivery Type" value={record.delivery_type || "Not recorded"} /><Detail label="Place of Delivery" value={record.place_of_delivery || "Not recorded"} /><Detail label="Birth Outcome" value={record.birth_outcome || "Not recorded"} />
    </div></section>
    <section className="resident-details-card visit-detail"><header><span>C</span><div><h3>Clinical Information</h3></div></header><div className="resident-details-items">
      <Detail label="Pregnancy Risk Factors" value={record.pregnancy_risk_factors || "No risk factors recorded."} /><Detail label="Medical Conditions" value={record.medical_conditions || "No medical conditions recorded."} /><Detail label="Medications" value={record.medications || "No medications recorded."} /><Detail label="Remarks" value={record.remarks || "No remarks recorded."} />
    </div></section>
  </main></div>;
}
