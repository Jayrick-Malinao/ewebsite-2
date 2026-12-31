import Link from "next/link";
import StaffForm from "@/components/users/StaffForm";
import ResidentsHeader from "@/components/residents/ResidentsHeader";
import { requireStaffAdmin } from "@/features/users/access";
import { emptyStaffValues } from "@/features/users/validation";
import "@/styles/health-visits.css";
import "@/styles/staff-form.css";

export default async function CreateStaffPage() {
  const session = await requireStaffAdmin();
  return <div className="resident-route pilot-admin"><ResidentsHeader name={session.name} role={session.role} title="Add Staff Account" /><main className="resident-page resident-page--form">
    <div className="resident-page-heading"><div><h2>Add Staff Account</h2><p>Create a Health Worker or Barangay Official account.</p></div><Link href="/users" className="resident-button resident-button--secondary">Back to Users</Link></div>
    <StaffForm mode="create" initial={emptyStaffValues()} />
  </main></div>;
}
