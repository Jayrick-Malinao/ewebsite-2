import SearchClearLink from "@/components/ui/SearchClearLink";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import HouseholdDeleteButton from "@/components/households/HouseholdDeleteButton";
import HouseholdsNotice from "@/components/households/HouseholdsNotice";
import MenuDismiss from "@/components/users/MenuDismiss";
import HouseholdSearchInput from "@/components/households/HouseholdSearchInput";
import ResidentsHeader from "@/components/residents/ResidentsHeader";
import { readHouseholdsNotice } from "@/features/households/notice";
import { getHouseholdDirectory } from "@/features/households/queries";
import { formatMobileForDisplay } from "@/features/residents/validation";
import { homeForRole } from "@/lib/roles";
import { getSession } from "@/lib/session";
import "@/styles/design-system.css";
import "@/styles/households.css";

export const metadata: Metadata = {
  title: "Households | Barangay Esperanza Health Center",
};

function directoryUrl(search: string, page = 1): string {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/households?${query}` : "/households";
}

export default async function HouseholdsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await getSession();
  if (!session) redirect("/login");
  if (!["System Administrator", "Official", "Health Worker"].includes(session.role)) {
    redirect(homeForRole(session.role));
  }
  const params = await searchParams;
  const rawSearch = typeof params.search === "string" ? params.search : "";
  const error = rawSearch.length > 255;
  const search = error ? "" : rawSearch.trim();
  const rawPage = typeof params.page === "string" ? params.page : "1";
  const parsedPage = /^\d+$/.test(rawPage) ? Number(rawPage) : 1;
  const page = Number.isSafeInteger(parsedPage) && parsedPage > 0 && parsedPage <= Math.floor(Number.MAX_SAFE_INTEGER / 10) ? parsedPage : 1;
  const { rows, total } = await getHouseholdDirectory(search, page);
  const pages = Math.ceil(total / 10);

  const cookieNotice = await readHouseholdsNotice();
  const notice = cookieNotice ?? (search && total === 0
    ? { tone: "info" as const, message: "No records matched your search." }
    : null);

  return (
    <div className="resident-route households-route pilot-admin">
      <HouseholdsNotice notice={notice} persist={cookieNotice !== null} />
      <MenuDismiss />
      <ResidentsHeader name={session.name} role={session.role} title="Household Management" />
      <main className="resident-page">
        <div className="resident-page-heading households-heading">
          <div>
            <h2>Manage Households</h2>
            <p>Register, search, view, and manage household information within Barangay Esperanza Health Center.</p>
          </div>
          <Link href="/households/create" className="resident-button resident-button--primary">
            +&nbsp; Add Household
          </Link>
        </div>

        {error && <p className="resident-alert resident-alert--error" role="alert">The search may not be greater than 255 characters.</p>}

        <section className="households-search">
          <div className="households-section-title">
            <span className="households-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg>
            </span>
            <div><h3>Search Household Records</h3><p>Search by household code, household head, address, or contact number.</p></div>
          </div>
          <form method="get" action="/households" className="households-search-form">
            <HouseholdSearchInput defaultValue={search} />
            <button type="submit" className="resident-button resident-button--primary">Search</button>
            {search && <SearchClearLink href="/households">Clear</SearchClearLink>}
          </form>
        </section>

        <section className="resident-directory-card households-directory">
          <div className="resident-directory-heading">
            <div className="households-section-title">
              <span className="households-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 11 12 4l9 7M5 10v10h14V10M9 20v-6h6v6" /></svg>
              </span>
              <div><h3>Household Records</h3><p>Registered households within Barangay Esperanza.</p></div>
            </div>
            <span className="households-count">{total.toLocaleString("en-PH")} Records</span>
          </div>
          <div className="households-table-scroll">
            <table className="households-table">
              <thead><tr><th>Household ID</th><th>Household Head</th><th>Purok</th><th>Status</th><th>Members</th><th><span className="household-sr-only">Actions</span></th></tr></thead>
              <tbody>
                {rows.map((household) => (
                  <tr key={household.id}>
                    <td><div className="households-id"><span className="households-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 11 12 4l9 7M5 10v10h14V10M9 20v-6h6v6" /></svg></span><div><strong>{household.household_code}</strong><small>ID #{household.id}</small></div></div></td>
                    <td><strong>{household.household_head_name}</strong></td>
                    <td>{household.address ? household.address.split(",")[0] : "—"}</td>
                    <td><span className={`resident-status ${household.status === "Active" ? "is-active" : "is-inactive"}`}><i aria-hidden="true" />{household.status === "Active" ? "Active" : "Inactive"}</span></td>
                    <td>{Number(household.residents_count).toLocaleString("en-PH")}</td>
                    <td>
                      <details className="household-actions">
                        <summary aria-label={`More actions for ${household.household_code}`}>⋮</summary>
                        <div className="household-actions-menu">
                          <Link href={`/households/${household.id}`}>View</Link>
                          <Link href={`/households/${household.id}/edit`}>Edit</Link>
                          <HouseholdDeleteButton
                            id={household.id}
                            code={household.household_code}
                            headName={household.household_head_name}
                            className="household-menu-danger"
                          />
                        </div>
                      </details>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="households-mobile-list">
            {rows.map((household) => (
              <article className="households-mobile-card" key={household.id}>
                <div className="households-mobile-title"><strong>{household.household_code}</strong><span className={`resident-status ${household.status === "Active" ? "is-active" : "is-inactive"}`}>{household.status === "Active" ? "Active" : "Inactive"}</span></div>
                <small>ID #{household.id}</small>
                <p><b>Household Head:</b> {household.household_head_name}</p>
                <p><b>Address:</b> {household.address || "—"}</p>
                <p><b>Members:</b> {Number(household.residents_count)}</p>
                <p><b>Contact:</b> {formatMobileForDisplay(household.contact_number)}</p>
                <div className="household-mobile-actions">
                  <Link className="household-mobile-view" href={`/households/${household.id}`}>View</Link>
                  <Link className="household-mobile-edit" href={`/households/${household.id}/edit`}>Edit</Link>
                  <HouseholdDeleteButton
                    id={household.id}
                    code={household.household_code}
                    headName={household.household_head_name}
                    className="household-mobile-delete"
                  />
                </div>
              </article>
            ))}
          </div>
          {rows.length === 0 && <div className="resident-empty-state"><h3>No households found</h3><p>{search ? "No household records match your search." : "Start by registering the first household."}</p></div>}
          {pages > 1 && <nav className="resident-pagination" aria-label="Household pages">
            <span>Showing {Math.min((page - 1) * 10 + 1, total)}–{Math.min(page * 10, total)} of {total}</span>
            <div>
              {page > 1 && <Link href={directoryUrl(search, page - 1)}>Previous</Link>}
              <span>Page {page} of {pages}</span>
              {page < pages && <Link href={directoryUrl(search, page + 1)}>Next</Link>}
            </div>
          </nav>}
        </section>
      </main>
    </div>
  );
}
