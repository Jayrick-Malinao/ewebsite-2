import type { Metadata } from "next";
import Link from "next/link";
import ResidentForm from "@/components/residents/ResidentForm";
import ResidentsHeader from "@/components/residents/ResidentsHeader";
import { getResidentHouseholds } from "@/features/residents/queries";
import { emptyResidentValues } from "@/features/residents/types";
import { getSession } from "@/lib/session";
import { manilaToday } from "@/lib/dates";

export const metadata: Metadata = {
  title: "Add Resident | Barangay Esperanza Health Center",
};

export default async function CreateResidentPage() {
  const [households, session] = await Promise.all([getResidentHouseholds(), getSession()]);
  return (
    <div className="resident-route pilot-admin">
      <ResidentsHeader name={session?.name ?? ""} title="Add Resident" />
      <main className="resident-page resident-page--form">
        <div className="resident-page-heading">
          <div>
            <p className="resident-eyebrow">Resident Management</p>
            <h2>Add New Resident</h2>
            <p>Enter the resident&apos;s household, personal, contact, and address information.</p>
          </div>
          <Link href="/residents" className="resident-button resident-button--secondary">Back to Residents</Link>
        </div>
        <ResidentForm
          mode="create"
          initialValues={emptyResidentValues()}
          households={households}
          today={manilaToday()}
        />
      </main>
    </div>
  );
}
