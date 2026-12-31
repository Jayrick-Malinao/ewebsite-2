import Link from "next/link";
import SeniorForm from "@/components/senior-citizens/SeniorForm";
import ResidentsHeader from "@/components/residents/ResidentsHeader";
import { requireHealthDirectoryAccess } from "@/features/health-directory/access";
import { getEligibleSeniors } from "@/features/senior-citizens/queries";
import { manilaToday } from "@/lib/dates";
import "@/styles/health-visits.css";

export default async function CreateSeniorPage() {
  const session = await requireHealthDirectoryAccess();
  const today = manilaToday();
  const residents = await getEligibleSeniors(today);
  return <div className="resident-route pilot-admin"><ResidentsHeader name={session.name} role={session.role} title="Add Senior Citizen" /><main className="resident-page resident-page--form">
    <div className="resident-page-heading"><div><h2>Add Senior Citizen</h2><p>Register an eligible senior resident.</p></div><Link href="/senior-citizens" className="resident-button resident-button--secondary">Back to Senior Citizens</Link></div>
    <SeniorForm today={today} residents={residents} />
  </main></div>;
}
