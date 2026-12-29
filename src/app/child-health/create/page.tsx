import Link from "next/link";
import ChildHealthForm from "@/components/child-health/ChildHealthForm";
import ResidentsHeader from "@/components/residents/ResidentsHeader";
import { requireHealthDirectoryAccess } from "@/features/health-directory/access";
import { getEligibleChildren } from "@/features/child-health/queries";
import { emptyChildValues } from "@/features/child-health/validation";
import { manilaToday } from "@/lib/dates";
import "@/styles/health-visits.css";

export default async function CreateChildHealthPage() {
  const session = await requireHealthDirectoryAccess();
  const today = manilaToday();
  const residents = await getEligibleChildren(today);
  return <div className="resident-route pilot-admin"><ResidentsHeader name={session.name} role={session.role} title="Add Child Health Record" /><main className="resident-page resident-page--form">
    <div className="resident-page-heading"><div><h2>Add Child Health Record</h2><p>Record a child&apos;s health assessment and growth.</p></div><Link href="/child-health" className="resident-button resident-button--secondary">Back to Child Health</Link></div>
    <ChildHealthForm mode="create" today={today} residents={residents} initial={emptyChildValues(today)} />
  </main></div>;
}
