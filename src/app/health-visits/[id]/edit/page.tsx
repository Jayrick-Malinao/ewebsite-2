import Link from "next/link";
import { notFound } from "next/navigation";
import HealthVisitForm from "@/components/health-visits/HealthVisitForm";
import ResidentsHeader from "@/components/residents/ResidentsHeader";
import { requireHealthDirectoryAccess } from "@/features/health-directory/access";
import { getHealthVisit, getVisitResidents } from "@/features/health-visits/queries";
import "@/styles/health-visits.css";

export default async function EditHealthVisitPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireHealthDirectoryAccess();
  const { id: raw } = await params;
  const id = Number(raw);
  if (!/^\d+$/.test(raw) || !Number.isSafeInteger(id) || id < 1) notFound();
  const [visit, residents] = await Promise.all([getHealthVisit(id), getVisitResidents()]);
  if (!visit) notFound();
  return <div className="resident-route pilot-admin"><ResidentsHeader name={session.name} role={session.role} title="Edit Health Visit" /><main className="resident-page resident-page--form">
    <div className="resident-page-heading"><div><h2>Edit Health Visit</h2><p>Update the consultation details for this resident.</p></div><Link href="/health-visits" className="resident-button resident-button--secondary">Back to Health Visits</Link></div>
    <HealthVisitForm mode="edit" id={id} residents={residents} initial={{ resident_id: String(visit.resident_id), visit_date: visit.visit_date.slice(0, 16).replace(" ", "T"), visit_type: visit.visit_type ?? "", attended_by: visit.attended_by ?? "", chief_complaint: visit.chief_complaint ?? "", assessment: visit.assessment ?? "", treatment: visit.treatment ?? "", remarks: visit.remarks ?? "" }} />
  </main></div>;
}
