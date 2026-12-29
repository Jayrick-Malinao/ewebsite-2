import Link from "next/link";
import { notFound } from "next/navigation";
import ResidentsHeader from "@/components/residents/ResidentsHeader";
import { requireHealthDirectoryAccess } from "@/features/health-directory/access";
import { getHealthRecord } from "@/features/health-records/queries";
import { residentName } from "@/features/health-visits/queries";
import { formatMobileForDisplay } from "@/features/residents/validation";
import "@/styles/health-visits.css";

function Detail({ label, value }: { label: string; value: string }) {
  return <div className="resident-detail-item"><span>{label}</span><p>{value}</p></div>;
}

export default async function HealthRecordDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireHealthDirectoryAccess();
  const { id: raw } = await params;
  const id = Number(raw);
  if (!/^\d+$/.test(raw) || !Number.isSafeInteger(id) || id < 1) notFound();
  const record = await getHealthRecord(id);
  if (!record) notFound();
  return <div className="resident-route pilot-admin"><ResidentsHeader name={session.name} role={session.role} title="Health Record Details" /><main className="resident-page resident-page--profile">
    <div className="resident-profile-heading"><div><h2>{residentName(record)}</h2><p>Resident ID #{record.resident_id}</p></div><div className="resident-profile-actions"><Link className="resident-button resident-button--secondary" href="/health-records">Back to Health Records</Link><Link className="resident-button resident-button--primary" href={`/health-records/${id}/edit`}>Edit Health Record</Link></div></div>
    <section className="resident-details-card visit-detail"><header><span>R</span><div><h3>Resident Information</h3><p>Resident associated with this health record.</p></div></header><div className="resident-details-items">
      <Detail label="Blood Type" value={record.blood_type || "Not recorded"} /><Detail label="Status" value={record.status || "Not recorded"} /><Detail label="Contact Number" value={formatMobileForDisplay(record.contact_number)} /><Detail label="PhilHealth Number" value={record.philhealth_number || "Not recorded"} />
    </div></section>
    <section className="resident-details-card visit-detail"><header><span>M</span><div><h3>Medical Information</h3><p>Registered medical history and current health details.</p></div></header><div className="resident-details-items">
      {([["Allergies", record.allergies], ["Chronic Conditions", record.chronic_conditions], ["Medical History", record.medical_history], ["Current Medications", record.current_medications], ["Disabilities", record.disabilities], ["Family Medical History", record.family_medical_history]] as const).map(([label, value]) => <Detail key={label} label={label} value={value || "None recorded."} />)}
    </div></section>
    <section className="resident-details-card visit-detail"><header><span>E</span><div><h3>Emergency Contact</h3><p>Contact person for emergencies.</p></div></header><div className="resident-details-items">
      <Detail label="Name" value={record.emergency_contact_name || "Not provided"} /><Detail label="Contact Number" value={record.emergency_contact_number ? formatMobileForDisplay(record.emergency_contact_number) : "Not provided"} /><Detail label="Relationship" value={record.emergency_contact_relationship || "Not provided"} />
    </div></section>
    <section className="resident-details-card visit-detail"><header><span>N</span><div><h3>Additional Notes</h3></div></header><div className="resident-details-items"><Detail label="Notes" value={record.notes || "No additional notes recorded."} /></div></section>
  </main></div>;
}
