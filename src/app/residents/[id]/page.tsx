import { formatDateValue } from "@/lib/date-format";
import { getDateFormat } from "@/features/settings/date-format";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ResidentsHeader from "@/components/residents/ResidentsHeader";
import { getResident } from "@/features/residents/queries";
import { formatMobileForDisplay } from "@/features/residents/validation";
import { getSession } from "@/lib/session";
import { ageAt, manilaToday } from "@/lib/dates";

export const metadata: Metadata = {
  title: "Resident Profile | Barangay Esperanza Health Center",
};

function detailDate(value: string | null, format: string, includeTime = false): string {
  if (!value) return "—";
  return formatDateValue(value, format, includeTime);
}

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="resident-detail-item">
      <span>{label}</span>
      <p>{children}</p>
    </div>
  );
}

export default async function ResidentProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const dateFormat = await getDateFormat();
  const { id: idValue } = await params;
  const id = Number(idValue);
  if (!Number.isSafeInteger(id) || id < 1) notFound();

  const [resident, session] = await Promise.all([getResident(id), getSession()]);
  if (!resident) notFound();
  const age = ageAt(resident.birth_date, manilaToday());

  return (
    <div className="resident-route pilot-admin">
      <ResidentsHeader name={session?.name ?? ""} title="Residents" />
      <main className="resident-page resident-page--profile">
        <div className="resident-profile-heading">
          <div>
            <p className="resident-eyebrow">Resident Record</p>
            <h2>{resident.fullName}</h2>
            <p>View the resident&apos;s personal profile, household association, and registered contact information.</p>
          </div>
          <div className="resident-profile-actions">
            <Link href="/residents" className="resident-button resident-button--secondary">Back to Residents</Link>
            <Link href={`/residents/${resident.id}/edit`} className="resident-button resident-button--primary">Edit Resident</Link>
          </div>
        </div>

        <section className="resident-profile-summary">
          <div className="resident-profile-identity">
            <span aria-hidden="true">{resident.first_name.slice(0, 1).toUpperCase()}</span>
            <div>
              <small>Resident Profile</small>
              <h2>{resident.fullName}</h2>
              <p>Resident Record ID: <b>{resident.id}</b></p>
              <div className="resident-profile-badges">
                <span className={`resident-status ${resident.status.toLowerCase() === "active" ? "is-active" : "is-inactive"}`}>
                  {resident.status || "Status not specified"}
                </span>
                {resident.is_household_head === "1" && <span className="resident-profile-badge">Household Head</span>}
              </div>
            </div>
          </div>
          <div className="resident-profile-stat-grid">
            <div><small>Age</small><strong>{age === null ? "—" : `${age} years`}</strong></div>
            <div><small>Gender</small><strong>{resident.gender || "—"}</strong></div>
          </div>
        </section>

        <div className="resident-details-grid">
          <section className="resident-details-card">
            <header><span aria-hidden="true">P</span><div><h3>Personal Information</h3><p>Basic demographic and identification details.</p></div></header>
            <div className="resident-details-items">
              <Detail label="First Name">{resident.first_name || "—"}</Detail>
              <Detail label="Middle Name">{resident.middle_name || "—"}</Detail>
              <Detail label="Last Name">{resident.last_name || "—"}</Detail>
              <Detail label="Suffix">{resident.suffix || "—"}</Detail>
              <Detail label="Date of Birth">{detailDate(resident.birth_date, dateFormat)}</Detail>
              <Detail label="Age">{age === null ? "—" : `${age} years old`}</Detail>
              <Detail label="Gender">{resident.gender || "—"}</Detail>
              <Detail label="Civil Status">{resident.civil_status || "—"}</Detail>
              <div className="resident-detail-item resident-detail-item--wide">
                <Detail label="PhilHealth Number">{resident.philhealth_number || "—"}</Detail>
              </div>
            </div>
          </section>

          <section className="resident-details-card">
            <header><span aria-hidden="true">C</span><div><h3>Contact Information</h3><p>Registered communication details and address.</p></div></header>
            <div className="resident-details-items resident-details-items--one">
              <Detail label="Contact Number">{formatMobileForDisplay(resident.contact_number)}</Detail>
              <Detail label="Email Address">{resident.email || "—"}</Detail>
              <Detail label="Resident Address">{resident.household_address || "—"}</Detail>
            </div>
          </section>

          <section className="resident-details-card">
            <header><span aria-hidden="true">H</span><div><h3>Household Information</h3><p>Household registration and relationship details.</p></div></header>
            <div className="resident-details-items resident-details-items--one">
              <Detail label="Household Code">{resident.household?.householdCode || "Not assigned"}</Detail>
              <Detail label="Household Head">
                {resident.is_household_head === "1"
                  ? <>{resident.fullName} <span>(This resident)</span></>
                  : resident.household?.headName || "—"}
              </Detail>
              <Detail label="Relationship to Household Head">{resident.relationship_to_head || "—"}</Detail>
              <Detail label="Household Address">{resident.household?.address || resident.household_address || "—"}</Detail>
              <Detail label="Household Contact Number">{formatMobileForDisplay(resident.household?.contactNumber ?? null)}</Detail>
            </div>
          </section>

          <section className="resident-details-card">
            <header><span aria-hidden="true">R</span><div><h3>Record Information</h3><p>System record identifier and timestamps.</p></div></header>
            <div className="resident-details-items resident-details-items--one">
              <Detail label="Resident Record ID">{resident.id}</Detail>
              <Detail label="Record Created">{detailDate(resident.createdAt, dateFormat)}</Detail>
              <Detail label="Last Updated">{detailDate(resident.updatedAt, dateFormat)}</Detail>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
