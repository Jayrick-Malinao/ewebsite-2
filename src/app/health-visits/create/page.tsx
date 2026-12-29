import Link from "next/link";
import HealthVisitForm from "@/components/health-visits/HealthVisitForm";
import ResidentsHeader from "@/components/residents/ResidentsHeader";
import { requireHealthDirectoryAccess } from "@/features/health-directory/access";
import { getVisitResidents } from "@/features/health-visits/queries";
import { emptyVisitValues } from "@/features/health-visits/validation";
import "@/styles/health-visits.css";

export default async function CreateHealthVisitPage() {
  const session = await requireHealthDirectoryAccess();
  const residents = await getVisitResidents();
  return <div className="resident-route pilot-admin"><ResidentsHeader name={session.name} role={session.role} title="Record Health Visit" /><main className="resident-page resident-page--form">
    <div className="resident-page-heading"><div><h2>Record Health Visit</h2><p>Record a consultation or health center visit for a resident.</p></div><Link href="/health-visits" className="resident-button resident-button--secondary">Back to Health Visits</Link></div>
    <HealthVisitForm mode="create" residents={residents} initial={emptyVisitValues(session.name)} />
  </main></div>;
}
