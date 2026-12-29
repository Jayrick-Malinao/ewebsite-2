import Link from "next/link";
import { notFound } from "next/navigation";
import StaffForm from "@/components/users/StaffForm";
import ResidentsHeader from "@/components/residents/ResidentsHeader";
import { requireStaffAdmin } from "@/features/users/access";
import { getStaff } from "@/features/users/queries";
import { emptyStaffValues, splitStaffName } from "@/features/users/validation";
import "@/styles/health-visits.css";
import "@/styles/staff-form.css";

export default async function EditStaffPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireStaffAdmin();
  const { id: raw } = await params;
  const id = Number(raw);
  if (!/^\d+$/.test(raw) || !Number.isSafeInteger(id) || id < 1) notFound();
  const staff = await getStaff(id);
  if (!staff) notFound();
  return <div className="resident-route pilot-admin"><ResidentsHeader name={session.name} role={session.role} title="Edit Staff Account" /><main className="resident-page resident-page--form">
    <div className="resident-page-heading"><div><h2>Edit Staff Account</h2><p>Update account details for {staff.name}.</p></div><Link href="/users" className="resident-button resident-button--secondary">Back to Users</Link></div>
    <StaffForm mode="edit" id={id} initial={{ ...emptyStaffValues(), ...splitStaffName(staff.name), email: staff.email, role: staff.role }} />
  </main></div>;
}
