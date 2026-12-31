import Link from "next/link";
import HealthRecordForm from "@/components/health-records/HealthRecordForm";
import ResidentsHeader from "@/components/residents/ResidentsHeader";
import { requireHealthDirectoryAccess } from "@/features/health-directory/access";
import { getAvailableRecordResidents } from "@/features/health-records/queries";
import { emptyRecordValues } from "@/features/health-records/validation";
import "@/styles/health-visits.css";

export default async function CreateHealthRecordPage() {
  const session = await requireHealthDirectoryAccess();
  const residents = await getAvailableRecordResidents();
  return <div className="resident-route pilot-admin"><ResidentsHeader name={session.name} role={session.role} title="Add Health Record" /><main className="resident-page resident-page--form">
    <div className="resident-page-heading"><div><h2>Add Health Record</h2><p>Register medical information for a resident.</p></div><Link href="/health-records" className="resident-button resident-button--secondary">Back to Health Records</Link></div>
    <HealthRecordForm mode="create" residents={residents} initial={emptyRecordValues()} />
  </main></div>;
}
