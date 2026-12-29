import { formatDateValue } from "@/lib/date-format";
import { getDateFormat } from "@/features/settings/date-format";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import HouseholdsNotice from "@/components/households/HouseholdsNotice";
import ResidentsHeader from "@/components/residents/ResidentsHeader";
import { readHouseholdsNotice } from "@/features/households/notice";
import { getHousehold } from "@/features/households/queries";
import { formatMobileForDisplay } from "@/features/residents/validation";
import { manilaToday, ageAt } from "@/lib/dates";
import { homeForRole } from "@/lib/roles";
import { getSession } from "@/lib/session";
import "@/styles/design-system.css";
import "@/styles/households.css";

export const metadata: Metadata = { title: "Household Details | Barangay Esperanza Health Center" };

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="resident-detail-item"><span>{label}</span><p>{children}</p></div>;
}

function birthDate(value: string | null, format: string): string {
  return formatDateValue(value, format);
}

function fullName(member: { first_name: string; middle_name: string | null; last_name: string; suffix: string | null }) {
  return [member.first_name, member.middle_name, `${member.last_name}${member.suffix ? `, ${member.suffix}` : ""}`].filter(Boolean).join(" ");
}

export default async function HouseholdDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const dateFormat = await getDateFormat();
  const session = await getSession();
  if (!session) redirect("/login");
  if (!["System Administrator", "Official", "Health Worker"].includes(session.role)) redirect(homeForRole(session.role));
  const { id: value } = await params;
  const id = Number(value);
  if (!/^\d+$/.test(value) || !Number.isSafeInteger(id) || id < 1) notFound();
  const result = await getHousehold(id);
  if (!result) notFound();
  const cookieNotice = await readHouseholdsNotice();
  const { household, members } = result;
  const head = members.find((member) => Boolean(member.is_household_head));
  const family = members.filter((member) => !member.is_household_head);
  const today = manilaToday();
  const memberAge = (value: string | null) => {
    const age = value === null ? null : ageAt(value, today);
    return age === null ? "N/A" : `${age} years`;
  };

  return (
    <div className="resident-route households-route pilot-admin">
      <HouseholdsNotice notice={cookieNotice} persist={cookieNotice !== null} />
      <ResidentsHeader name={session.name} role={session.role} title="Household Details" />
      <main className="resident-page resident-page--profile">
        <div className="resident-profile-heading">
          <div><h2>{household.household_head_name}</h2><p>Household Code: {household.household_code}</p></div>
          <div className="resident-profile-actions">
            <Link href="/households" className="resident-button resident-button--secondary">Back to Households</Link>
            <Link href={`/households/${id}/edit`} className="resident-button resident-button--primary">Edit Household</Link>
          </div>
        </div>
        <section className="resident-details-card household-detail-card">
          <header><span aria-hidden="true">H</span><div><h3>Household Information</h3><p>General information about this household.</p></div></header>
          <div className="resident-details-items">
            <Detail label="Household Code">{household.household_code}</Detail>
            <Detail label="Status"><span className={`resident-status ${household.status === "Active" ? "is-active" : "is-inactive"}`}>{household.status}</span></Detail>
            <Detail label="Family Members">{members.length} {members.length === 1 ? "resident" : "residents"}</Detail>
            <Detail label="Address">{household.address}</Detail>
            <Detail label="Contact Number">{formatMobileForDisplay(household.contact_number)}</Detail>
          </div>
        </section>
        <section className="resident-details-card household-detail-card">
          {head && <details className="household-detail-expand">
            <summary><span><strong>Household Head</strong><small>Primary household member.</small></span><span aria-hidden="true">⌄</span></summary>
            <div className="resident-details-items">
              <Detail label="Full Name">{fullName(head)}</Detail>
              <Detail label="Birth Date">{birthDate(head.birth_date, dateFormat)}<br />Age: {memberAge(head.birth_date)}</Detail>
              <Detail label="Gender">{head.gender}</Detail>
              <Detail label="Civil Status">{head.civil_status || "—"}</Detail>
              <Detail label="Contact Number">{formatMobileForDisplay(head.contact_number)}</Detail>
              <Detail label="Email">{head.email || "Not provided"}</Detail>
              <Detail label="PhilHealth Number">{head.philhealth_number || "Not provided"}</Detail>
            </div>
          </details>}
          <details className="household-detail-expand">
            <summary><span><strong>Family Members</strong><small>Residents registered under this household.</small></span><span aria-hidden="true">⌄</span></summary>
            {family.length ? family.map((member) => <article className="household-family-member" key={member.id}>
              <div><strong>{fullName(member)}</strong><p>{member.relationship_to_head || "Relationship not provided"} · Resident #{member.id}</p></div>
              <div className="resident-details-items">
                <Detail label="Birth Date">{birthDate(member.birth_date, dateFormat)}<br />Age: {memberAge(member.birth_date)}</Detail>
                <Detail label="Gender">{member.gender || "—"}</Detail>
                <Detail label="Civil Status">{member.civil_status || "—"}</Detail>
              </div>
            </article>) : <div className="resident-empty-state"><h3>No additional family members</h3><p>Only the household head is currently registered.</p></div>}
          </details>
        </section>
      </main>
    </div>
  );
}
