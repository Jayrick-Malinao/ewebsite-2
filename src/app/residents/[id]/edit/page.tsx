import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ResidentForm from "@/components/residents/ResidentForm";
import ResidentsHeader from "@/components/residents/ResidentsHeader";
import { getResident } from "@/features/residents/queries";
import { getSession } from "@/lib/session";
import { manilaToday } from "@/lib/dates";

export const metadata: Metadata = {
  title: "Edit Resident | Barangay Esperanza Health Center",
};

export default async function EditResidentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: idValue } = await params;
  const id = Number(idValue);
  if (!Number.isSafeInteger(id) || id < 1) notFound();

  const [resident, session] = await Promise.all([getResident(id), getSession()]);
  if (!resident) notFound();

  return (
    <div className="resident-route pilot-admin">
      <ResidentsHeader name={session?.name ?? ""} title="Edit Resident" />
      <main className="resident-page resident-page--form">
        <div className="resident-page-heading">
          <div>
            <p className="resident-eyebrow">Resident Management</p>
            <h2>Edit Resident Information</h2>
            <p>Update the demographic and contact details for {resident.fullName}.</p>
          </div>
          <Link href={`/residents/${resident.id}`} className="resident-button resident-button--secondary">View Resident</Link>
        </div>
        <ResidentForm
          mode="edit"
          residentId={resident.id}
          initialValues={resident}
          households={[]}
          today={manilaToday()}
        />
      </main>
    </div>
  );
}
