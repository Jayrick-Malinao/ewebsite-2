import Link from "next/link";
import { notFound } from "next/navigation";
import ImmunizationForm from "@/components/immunizations/ImmunizationForm";
import ResidentsHeader from "@/components/residents/ResidentsHeader";
import { requireHealthDirectoryAccess } from "@/features/health-directory/access";
import { residentName } from "@/features/health-visits/queries";
import { getImmunization } from "@/features/immunizations/queries";
import { manilaToday } from "@/lib/dates";
import "@/styles/health-visits.css";

export default async function EditImmunizationPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireHealthDirectoryAccess();
  const { id: raw } = await params;
  const id = Number(raw);
  if (!/^\d+$/.test(raw) || !Number.isSafeInteger(id) || id < 1) notFound();
  const record = await getImmunization(id);
  if (!record) notFound();
  return <div className="resident-route pilot-admin"><ResidentsHeader name={session.name} role={session.role} title="Edit Immunization" /><main className="resident-page resident-page--form">
    <div className="resident-page-heading"><div><h2>Edit Immunization</h2><p>Update vaccine and administration details.</p></div><Link href="/immunizations" className="resident-button resident-button--secondary">Back to Immunization</Link></div>
    <ImmunizationForm mode="edit" id={id} today={manilaToday()} residents={[{ id: record.resident_id, name: residentName(record) }]} initial={{
      resident_id: String(record.resident_id), vaccine_name: record.vaccine_name, vaccine_type: record.vaccine_type ?? "", dose_number: record.dose_number ?? "",
      date_administered: record.date_administered, next_dose_date: record.next_dose_date ?? "", batch_number: record.batch_number ?? "",
      administered_by: record.administered_by ?? "", site_of_administration: record.site_of_administration ?? "", remarks: record.remarks ?? "",
    }} />
  </main></div>;
}
