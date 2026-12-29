import Link from "next/link";
import { notFound } from "next/navigation";
import ChildHealthForm from "@/components/child-health/ChildHealthForm";
import ResidentsHeader from "@/components/residents/ResidentsHeader";
import { requireHealthDirectoryAccess } from "@/features/health-directory/access";
import { getChildRecord } from "@/features/child-health/queries";
import { residentName } from "@/features/health-visits/queries";
import { manilaToday } from "@/lib/dates";
import "@/styles/health-visits.css";

export default async function EditChildHealthPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireHealthDirectoryAccess();
  const { id: raw } = await params;
  const id = Number(raw);
  if (!/^\d+$/.test(raw) || !Number.isSafeInteger(id) || id < 1) notFound();
  const record = await getChildRecord(id);
  if (!record) notFound();
  return <div className="resident-route pilot-admin"><ResidentsHeader name={session.name} role={session.role} title="Edit Child Health Record" /><main className="resident-page resident-page--form">
    <div className="resident-page-heading"><div><h2>Edit Child Health Record</h2><p>Update assessment and preventive care details.</p></div><Link href="/child-health" className="resident-button resident-button--secondary">Back to Child Health</Link></div>
    <ChildHealthForm mode="edit" id={id} today={manilaToday()} residents={[{ id: record.resident_id, name: residentName(record) }]} initial={{
      resident_id: String(record.resident_id), assessment_date: record.assessment_date, weight_kg: record.weight_kg ?? "", height_cm: record.height_cm ?? "",
      nutritional_status: record.nutritional_status ?? "", breastfeeding_status: record.breastfeeding_status ?? "", vitamin_a_status: record.vitamin_a_status ?? "",
      vitamin_a_date: record.vitamin_a_date ?? "", deworming_status: record.deworming_status ?? "", deworming_date: record.deworming_date ?? "",
      developmental_milestones: record.developmental_milestones ?? "", health_assessment: record.health_assessment ?? "", remarks: record.remarks ?? "",
    }} />
  </main></div>;
}
