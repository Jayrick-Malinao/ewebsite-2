import Link from "next/link";
import { notFound } from "next/navigation";
import ResidentsHeader from "@/components/residents/ResidentsHeader";
import { requireStaffAdmin } from "@/features/users/access";
import { deleteStaff } from "@/features/users/actions";
import { getStaff } from "@/features/users/queries";
import "@/styles/health-visits.css";

export default async function DeleteStaffPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireStaffAdmin();
  const { id: raw } = await params;
  const id = Number(raw);
  if (!/^\d+$/.test(raw) || !Number.isSafeInteger(id) || id < 1) notFound();
  const staff = await getStaff(id);
  if (!staff) notFound();
  return <div className="resident-route pilot-admin"><ResidentsHeader name={session.name} role={session.role} title="Delete Staff Account" /><main className="resident-page resident-page--form">
    <div className="resident-page-heading"><div><h2>Delete Staff Account</h2><p>Review the account before permanently deleting it.</p></div></div>
    <section className="resident-form-card"><div className="resident-form-card__heading"><span>!</span><div><h2>Confirm Account Deletion</h2><p>This action permanently removes the staff account.</p></div></div><div className="resident-form-card__body">
      <p><strong>{staff.name}</strong></p><p>{staff.email} · {staff.role}</p>
      <form className="visit-form-actions" action={deleteStaff}><input type="hidden" name="id" value={id} /><input type="hidden" name="confirmed" value="yes" /><Link href="/users" className="resident-button resident-button--secondary">Cancel</Link><button type="submit" className="resident-button resident-button--primary">Delete Staff Account</button></form>
    </div></section>
  </main></div>;
}
