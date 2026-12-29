import Link from "next/link";
import ImmunizationForm from "@/components/immunizations/ImmunizationForm";
import ResidentsHeader from "@/components/residents/ResidentsHeader";
import { requireHealthDirectoryAccess } from "@/features/health-directory/access";
import { getEligibleImmunizationResidents } from "@/features/immunizations/queries";
import { emptyImmunizationValues } from "@/features/immunizations/validation";
import { manilaToday } from "@/lib/dates";
import "@/styles/health-visits.css";

export default async function CreateImmunizationPage() {
  const session = await requireHealthDirectoryAccess();
  const today = manilaToday();
  const residents = await getEligibleImmunizationResidents(today);
  return <div className="resident-route pilot-admin"><ResidentsHeader name={session.name} role={session.role} title="Add Immunization" /><main className="resident-page resident-page--form">
    <div className="resident-page-heading"><div><h2>Add Immunization</h2><p>Record an immunization for an eligible resident.</p></div><Link href="/immunizations" className="resident-button resident-button--secondary">Back to Immunization</Link></div>
    <ImmunizationForm mode="create" today={today} residents={residents} initial={emptyImmunizationValues()} />
  </main></div>;
}
