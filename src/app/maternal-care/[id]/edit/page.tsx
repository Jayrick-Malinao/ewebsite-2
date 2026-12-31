import Link from "next/link";
import { notFound } from "next/navigation";
import MaternalForm from "@/components/maternal-care/MaternalForm";
import ResidentsHeader from "@/components/residents/ResidentsHeader";
import { requireHealthDirectoryAccess } from "@/features/health-directory/access";
import { getMaternalRecord } from "@/features/maternal-care/queries";
import { residentName } from "@/features/health-visits/queries";
import { manilaToday } from "@/lib/dates";
import "@/styles/health-visits.css";

export default async function EditMaternalPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireHealthDirectoryAccess();
  const { id: raw } = await params;
  const id = Number(raw);
  if (!/^\d+$/.test(raw) || !Number.isSafeInteger(id) || id < 1) notFound();
  const record = await getMaternalRecord(id);
  if (!record) notFound();
  return <div className="resident-route pilot-admin"><ResidentsHeader name={session.name} role={session.role} title="Edit Maternal Record" /><main className="resident-page resident-page--form">
    <div className="resident-page-heading"><div><h2>Edit Maternal Record</h2><p>Update pregnancy and prenatal care information.</p></div><Link href="/maternal-care" className="resident-button resident-button--secondary">Back to Maternal Care</Link></div>
    <MaternalForm mode="edit" id={id} pregnancyNumber={record.pregnancy_number} today={manilaToday()} residents={[{ id: record.resident_id, name: residentName(record) }]} initial={{
      resident_id: String(record.resident_id), pregnancy_status: record.pregnancy_status, last_menstrual_period: record.last_menstrual_period ?? "",
      expected_delivery_date: record.expected_delivery_date ?? "", actual_delivery_date: record.actual_delivery_date ?? "", last_prenatal_visit: record.last_prenatal_visit ?? "",
      prenatal_visit_count: String(record.prenatal_visit_count), delivery_type: record.delivery_type ?? "", place_of_delivery: record.place_of_delivery ?? "",
      birth_outcome: record.birth_outcome ?? "", pregnancy_risk_factors: record.pregnancy_risk_factors ?? "", medical_conditions: record.medical_conditions ?? "",
      medications: record.medications ?? "", remarks: record.remarks ?? "",
    }} />
  </main></div>;
}
