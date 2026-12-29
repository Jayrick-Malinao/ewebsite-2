import { formatDateValue } from "@/lib/date-format";
import { getDateFormat } from "@/features/settings/date-format";
import Link from "next/link";
import { notFound } from "next/navigation";
import ResidentsHeader from "@/components/residents/ResidentsHeader";
import { requireHealthDirectoryAccess } from "@/features/health-directory/access";
import { residentName } from "@/features/health-visits/queries";
import { getImmunization } from "@/features/immunizations/queries";
import { formatMobileForDisplay } from "@/features/residents/validation";
import "@/styles/health-visits.css";

function Detail({ label, value }: { label: string; value: string }) {
  return <div className="resident-detail-item"><span>{label}</span><p>{value}</p></div>;
}

function dateLabel(value: string | null, format: string, withTime = false): string {
  return formatDateValue(value, format, withTime);
}

export default async function ImmunizationDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const dateFormat = await getDateFormat();
  const session = await requireHealthDirectoryAccess();
  const { id: raw } = await params;
  const id = Number(raw);
  if (!/^\d+$/.test(raw) || !Number.isSafeInteger(id) || id < 1) notFound();
  const record = await getImmunization(id);
  if (!record) notFound();
  return <div className="resident-route pilot-admin"><ResidentsHeader name={session.name} role={session.role} title="Immunization Details" /><main className="resident-page resident-page--profile">
    <div className="resident-profile-heading"><div><h2>{record.vaccine_name}</h2><p>{residentName(record)} · Resident #{record.resident_id}</p></div><div className="resident-profile-actions"><Link className="resident-button resident-button--secondary" href="/immunizations">Back to Immunization</Link><Link className="resident-button resident-button--primary" href={`/immunizations/${id}/edit`}>Edit Immunization</Link></div></div>
    <section className="resident-details-card visit-detail"><header><span>R</span><div><h3>Resident Information</h3></div></header><div className="resident-details-items">
      <Detail label="Resident" value={residentName(record)} /><Detail label="Birth Date" value={dateLabel(record.birth_date, dateFormat)} /><Detail label="Gender" value={record.gender} /><Detail label="Contact Number" value={formatMobileForDisplay(record.contact_number)} />
    </div><p><Link href={`/residents/${record.resident_id}`}>View Resident</Link></p></section>
    <section className="resident-details-card visit-detail"><header><span>V</span><div><h3>Immunization Information</h3></div></header><div className="resident-details-items">
      <Detail label="Vaccine Name" value={record.vaccine_name} /><Detail label="Vaccine Type" value={record.vaccine_type || "—"} /><Detail label="Dose Number" value={record.dose_number || "—"} /><Detail label="Date Administered" value={dateLabel(record.date_administered, dateFormat)} /><Detail label="Next Dose Date" value={dateLabel(record.next_dose_date, dateFormat)} /><Detail label="Batch Number" value={record.batch_number || "—"} /><Detail label="Administered By" value={record.administered_by || "—"} /><Detail label="Site of Administration" value={record.site_of_administration || "—"} /><Detail label="Remarks" value={record.remarks || "—"} />
    </div></section>
  </main></div>;
}
