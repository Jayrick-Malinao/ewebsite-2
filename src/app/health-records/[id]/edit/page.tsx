import Link from "next/link";
import { notFound } from "next/navigation";
import HealthRecordForm from "@/components/health-records/HealthRecordForm";
import ResidentsHeader from "@/components/residents/ResidentsHeader";
import { requireHealthDirectoryAccess } from "@/features/health-directory/access";
import { getHealthRecord } from "@/features/health-records/queries";
import { residentName } from "@/features/health-visits/queries";
import { formatMobileForInput } from "@/features/residents/validation";
import "@/styles/health-visits.css";

export default async function EditHealthRecordPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireHealthDirectoryAccess();
  const { id: raw } = await params;
  const id = Number(raw);
  if (!/^\d+$/.test(raw) || !Number.isSafeInteger(id) || id < 1) notFound();
  const record = await getHealthRecord(id);
  if (!record) notFound();
  const parts = (record.emergency_contact_name ?? "").trim().split(/\s+/).filter(Boolean);
  return <div className="resident-route pilot-admin"><ResidentsHeader name={session.name} role={session.role} title="Edit Health Record" /><main className="resident-page resident-page--form">
    <div className="resident-page-heading"><div><h2>Edit Health Record</h2><p>Update medical information for this resident.</p></div><Link href="/health-records" className="resident-button resident-button--secondary">Back to Health Records</Link></div>
    <HealthRecordForm mode="edit" id={id} residents={[{ id: record.resident_id, name: residentName(record) }]} initial={{
      resident_id: String(record.resident_id), blood_type: record.blood_type ?? "", allergies: record.allergies ?? "",
      chronic_conditions: record.chronic_conditions ?? "", medical_history: record.medical_history ?? "", current_medications: record.current_medications ?? "",
      disabilities: record.disabilities ?? "", family_medical_history: record.family_medical_history ?? "", notes: record.notes ?? "",
      emergency_contact_first_name: parts[0] ?? "", emergency_contact_middle_name: parts.length > 2 ? parts.slice(1, -1).join(" ") : "",
      emergency_contact_last_name: parts.length > 1 ? parts[parts.length - 1] : "",
      emergency_contact_number: formatMobileForInput(record.emergency_contact_number), emergency_contact_relationship: record.emergency_contact_relationship ?? "",
    }} />
  </main></div>;
}
