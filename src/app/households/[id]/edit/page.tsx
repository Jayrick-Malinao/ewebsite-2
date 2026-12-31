import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import HouseholdForm from "@/components/households/HouseholdForm";
import ResidentsHeader from "@/components/residents/ResidentsHeader";
import { updateHousehold } from "@/features/households/actions";
import { getHousehold, type HouseholdMember } from "@/features/households/queries";
import { type HeadPerson, type HouseholdPerson, type HouseholdValues } from "@/features/households/validation";
import { splitBarangayAddress } from "@/features/residents/validation";
import { manilaToday } from "@/lib/dates";
import { homeForRole } from "@/lib/roles";
import { getSession } from "@/lib/session";
import "@/styles/design-system.css";
import "@/styles/health-visits.css";
import "@/styles/households.css";

function text(value: string | null | undefined): string {
  return value ?? "";
}

// Stored numbers are 639XXXXXXXXX; the form shows the local 09XXXXXXXXX format.
function localMobile(value: string | null | undefined): string {
  const raw = text(value);
  return /^639\d{9}$/.test(raw) ? `0${raw.slice(2)}` : raw;
}

function purokOf(address: string | null | undefined): string {
  return splitBarangayAddress(text(address)).purok ?? "";
}

function toPerson(member: HouseholdMember): HouseholdPerson {
  return {
    id: String(member.id),
    first_name: member.first_name,
    middle_name: text(member.middle_name),
    last_name: member.last_name,
    suffix: text(member.suffix),
    birth_date: text(member.birth_date),
    gender: text(member.gender),
    civil_status: text(member.civil_status),
    email: text(member.email),
    philhealth_number: text(member.philhealth_number),
    purok: purokOf(member.household_address),
    relationship_to_head: text(member.relationship_to_head),
    status: member.status || "Active",
  };
}

export default async function EditHouseholdPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) redirect("/login");
  if (!["System Administrator", "Official", "Health Worker"].includes(session.role)) redirect(homeForRole(session.role));

  const { id: value } = await params;
  if (!/^\d+$/.test(value)) notFound();
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id < 1) notFound();

  const result = await getHousehold(id);
  if (!result) notFound();
  const { household, members } = result;

  const headRow = members.find((member) => Boolean(member.is_household_head));
  if (!headRow) notFound();
  const head: HeadPerson = { ...toPerson(headRow), contact_number: localMobile(headRow.contact_number) };

  const values: HouseholdValues = {
    purok: purokOf(household.address),
    status: household.status,
    head,
    members: members.filter((member) => !member.is_household_head).map(toPerson),
  };

  return (
    <div className="resident-route households-route pilot-admin">
      <ResidentsHeader name={session.name} role={session.role} title="Edit Household" />
      <main className="resident-page resident-page--form">
        <div className="resident-page-heading">
          <div>
            <h2>Edit Household</h2>
            <p>Update {household.household_code}.</p>
          </div>
          <Link href={`/households/${id}`} className="resident-button resident-button--secondary">Back to Household</Link>
        </div>
        <HouseholdForm
          mode="edit"
          today={manilaToday()}
          initial={values}
          action={updateHousehold.bind(null, id)}
          cancelHref={`/households/${id}`}
          submitLabel="Update Household"
        />
      </main>
    </div>
  );
}
