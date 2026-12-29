import Link from "next/link";
import MaternalForm from "@/components/maternal-care/MaternalForm";
import ResidentsHeader from "@/components/residents/ResidentsHeader";
import { requireHealthDirectoryAccess } from "@/features/health-directory/access";
import { getMaternalResidents } from "@/features/maternal-care/queries";
import { emptyMaternalValues } from "@/features/maternal-care/validation";
import { manilaToday } from "@/lib/dates";
import "@/styles/health-visits.css";

export default async function CreateMaternalPage() {
  const session = await requireHealthDirectoryAccess();
  const residents = await getMaternalResidents();
  return <div className="resident-route pilot-admin"><ResidentsHeader name={session.name} role={session.role} title="Add Maternal Record" /><main className="resident-page resident-page--form">
    <div className="resident-page-heading"><div><h2>Add Maternal Record</h2><p>Record pregnancy, prenatal care, and delivery information.</p></div><Link href="/maternal-care" className="resident-button resident-button--secondary">Back to Maternal Care</Link></div>
    <MaternalForm mode="create" today={manilaToday()} residents={residents} initial={emptyMaternalValues()} />
  </main></div>;
}
