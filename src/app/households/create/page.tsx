import Link from "next/link";
import HouseholdForm from "@/components/households/HouseholdForm";
import ResidentsHeader from "@/components/residents/ResidentsHeader";
import { requireHealthDirectoryAccess } from "@/features/health-directory/access";
import { createHousehold } from "@/features/households/actions";
import { emptyHead, type HouseholdValues } from "@/features/households/validation";
import { manilaToday } from "@/lib/dates";
import "@/styles/design-system.css";
import "@/styles/health-visits.css";
import "@/styles/households.css";

export default async function CreateHouseholdPage() {
  const session = await requireHealthDirectoryAccess();
  const initial: HouseholdValues = { purok: "", status: "Active", head: emptyHead(), members: [] };
  return (
    <div className="resident-route households-route pilot-admin">
      <ResidentsHeader name={session.name} role={session.role} title="Add Household" />
      <main className="resident-page resident-page--form">
        <div className="resident-page-heading">
          <div>
            <h2>Register Household</h2>
            <p>Create a household and its resident records.</p>
          </div>
          <Link href="/households" className="resident-button resident-button--secondary">Back to Households</Link>
        </div>
        <HouseholdForm
          mode="create"
          today={manilaToday()}
          initial={initial}
          action={createHousehold}
          cancelHref="/households"
          submitLabel="Register Household"
        />
      </main>
    </div>
  );
}
