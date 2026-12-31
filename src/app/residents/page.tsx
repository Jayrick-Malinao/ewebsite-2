import { formatDateValue } from "@/lib/date-format";
import { getDateFormat } from "@/features/settings/date-format";
import SearchClearLink from "@/components/ui/SearchClearLink";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import ResidentDeleteForm from "@/components/residents/ResidentDeleteForm";
import ResidentSearchInput from "@/components/residents/ResidentSearchInput";
import ResidentsHeader from "@/components/residents/ResidentsHeader";
import MenuDismiss from "@/components/users/MenuDismiss";
import { getResidentDirectory, getResidentSummary } from "@/features/residents/queries";
import { RESIDENT_FILTERS, type ResidentFilter } from "@/features/residents/types";
import { formatMobileForDisplay, splitBarangayAddress } from "@/features/residents/validation";
import { getSession } from "@/lib/session";
import { homeForRole } from "@/lib/roles";
import "@/styles/users.css";
import "@/styles/households.css";

export const metadata: Metadata = {
  title: "Residents | Barangay Esperanza Health Center",
};

const FILTER_LABELS: Record<ResidentFilter, string> = {
  senior_age: "Senior Citizens (60+)",
  senior_registered: "Senior Citizens (Active Record)",
  pregnant: "Pregnant",
  children_18: "Children (18 and below)",
  children_5: "Children (0–5)",
};

type SearchParams = Record<string, string | string[] | undefined>;

function firstValue(value: string | string[] | undefined): string {
  return typeof value === "string" ? value : "";
}

function directoryUrl(search: string, filter: string, page?: number): string {
  const query = new URLSearchParams();
  if (search) query.set("search", search);
  if (filter) query.set("filter", filter);
  if (page && page > 1) query.set("page", String(page));
  const suffix = query.toString();
  return suffix ? `/residents?${suffix}` : "/residents";
}

function nameInitials(firstName: string, lastName: string): string {
  return `${firstName.slice(0, 1)}${lastName.slice(0, 1)}`.toUpperCase();
}

function dateLabel(value: string | null, format: string): string {
  return formatDateValue(value, format);
}

const ICON_PERSON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <circle cx="12" cy="8" r="3" />
    <path d="M5 20v-1a7 7 0 0 1 14 0v1z" />
  </svg>
);

export default async function ResidentsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const session = await getSession();
  const dateFormat = await getDateFormat();
  if (!session) redirect("/login");
  if (!["System Administrator", "Official", "Health Worker"].includes(session.role)) redirect(homeForRole(session.role));
  const params = await searchParams;
  const rawSearch = firstValue(params.search);
  const search = rawSearch.trim();
  const rawFilter = firstValue(params.filter);
  const filter = RESIDENT_FILTERS.includes(rawFilter as ResidentFilter)
    ? (rawFilter as ResidentFilter)
    : "";
  const pageNumber = Number.parseInt(firstValue(params.page), 10);
  const page = Number.isSafeInteger(pageNumber) && pageNumber > 0 ? pageNumber : 1;
  const errors = [
    rawSearch.length > 255 ? "The search may not be greater than 255 characters." : "",
    rawFilter && !filter ? "The selected resident filter is invalid." : "",
  ].filter(Boolean);
  const [data, summary] = await Promise.all([
    getResidentDirectory({
      search: rawSearch.length > 255 ? "" : search,
      filter,
      page,
    }),
    getResidentSummary(),
  ]);
  const pages = Math.ceil(data.total / data.pageSize);
  const successMessage =
    firstValue(params.success) === "created"
      ? "Resident added successfully."
      : firstValue(params.success) === "updated"
        ? "Resident updated successfully."
        : firstValue(params.success) === "deleted"
          ? "Resident deleted successfully."
          : "";
  const errorMessage =
    firstValue(params.error) === "head-has-members"
      ? "This household head cannot be deleted while family members are still connected to the household."
      : firstValue(params.error) === "not-found"
        ? "The resident record no longer exists."
        : "";

  return (
    <div className="resident-route users-route">
      <MenuDismiss />
      <ResidentsHeader name={session.name} role={session.role} />
      <main className="resident-page">
        <div className="resident-page-heading households-heading">
          <div>
            <h2>Residents</h2>
            <p>Manage and maintain individual resident information registered with Barangay Esperanza Health Center.</p>
          </div>
        </div>

        {successMessage && <div className="resident-alert resident-alert--success" role="status">{successMessage}</div>}
        {errorMessage && <div className="resident-alert resident-alert--error" role="alert">{errorMessage}</div>}
        {errors.map((error) => <div className="resident-alert resident-alert--error" role="alert" key={error}>{error}</div>)}

        <div className="users-summary">
          {[
            ["Total Residents", summary.total, "Registered in the system"],
            ["Senior Citizens", summary.seniors, "Aged 60 and above"],
            ["Active Residents", summary.active, "Status set to Active"],
          ].map(([label, count, description]) => (
            <article key={label} className="users-summary-card">
              <div>
                <h3>{label}</h3>
                <strong>{Number(count).toLocaleString("en-PH")}</strong>
                <p>{description}</p>
              </div>
              <span className="households-icon" aria-hidden="true">{ICON_PERSON}</span>
            </article>
          ))}
        </div>

        <section className="households-search">
          <div className="households-section-title">
            <span className="households-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 6h16M7 12h10M10 18h4" /></svg>
            </span>
            <div>
              <h3>Filter Residents</h3>
              <p>Search by resident name or filter the directory.</p>
            </div>
          </div>
          <form method="get" action="/residents" className="users-filter-form">
            <div className="households-search-form">
              {filter && <input type="hidden" name="filter" value={filter} />}
              <ResidentSearchInput defaultValue={search} />
              <button type="submit" className="resident-button resident-button--primary">Search</button>
              <details className="users-filter">
                <summary className="resident-button resident-button--primary">
                  Filter <span aria-hidden="true">⌄</span>
                </summary>
                <div className="resident-filter-menu">
                  <Link href={directoryUrl(search, "")} aria-current={!filter ? "true" : undefined}>All Residents</Link>
                  {RESIDENT_FILTERS.map((value) => (
                    <Link
                      key={value}
                      href={directoryUrl(search, value)}
                      aria-current={filter === value ? "true" : undefined}
                      className={filter === value ? "is-selected" : undefined}
                    >
                      {FILTER_LABELS[value]}
                    </Link>
                  ))}
                </div>
              </details>
              {(search || filter) && (
                <SearchClearLink href="/residents">Clear</SearchClearLink>
              )}
            </div>
          </form>
        </section>

        <section className="resident-directory-card households-directory">
          <div className="resident-directory-heading">
            <div className="households-section-title">
              <span className="households-icon" aria-hidden="true">{ICON_PERSON}</span>
              <div>
                <h3>Resident Directory</h3>
                <p>Individual resident records currently registered in the system.</p>
              </div>
            </div>
            <span className="households-count">
              {data.total.toLocaleString("en-PH")} {data.total === 1 ? "record" : "records"}
            </span>
          </div>
          {filter && (
            <p className="resident-directory-filter">
              {filter && <span>{FILTER_LABELS[filter]}</span>}
            </p>
          )}

          {data.residents.length > 0 ? (
            <>
              <div className="resident-table-scroll">
                <table className="resident-table">
                  <thead>
                    <tr>
                      <th>Resident</th>
                      <th>Purok</th>
                      <th>Status</th>
                      <th><span className="resident-visually-hidden">Actions</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.residents.map((resident) => {
                      const purok = splitBarangayAddress(resident.address).purok ?? "—";
                      return (
                        <tr key={resident.id}>
                          <td>
                            <div className="resident-table-person">
                              <span>{nameInitials(resident.firstName, resident.lastName)}</span>
                              <div>
                                <strong>{resident.fullName}</strong>
                                {resident.email && <small>{resident.email}</small>}
                              </div>
                            </div>
                          </td>
                          <td>{purok}</td>
                          <td>
                            <span className={`resident-status ${resident.status === "Active" ? "is-active" : "is-inactive"}`}>
                              <i aria-hidden="true" />
                              {resident.status ?? "Status not specified"}
                            </span>
                          </td>
                          <td className="resident-table-actions">
                            <details>
                              <summary aria-label={`More actions for ${resident.fullName}`}>•••</summary>
                              <div className="resident-actions-menu">
                                <Link href={`/residents/${resident.id}`}>View</Link>
                                <Link href={`/residents/${resident.id}/edit`}>Edit</Link>
                                <ResidentDeleteForm id={resident.id} name={resident.fullName} />
                              </div>
                            </details>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="resident-mobile-list">
                {data.residents.map((resident) => (
                  <article className="resident-mobile-card" key={resident.id}>
                    <div className="resident-mobile-heading">
                      <span className="resident-mobile-avatar">{nameInitials(resident.firstName, resident.lastName)}</span>
                      <div>
                        <strong>{resident.fullName}</strong>
                        <small>{resident.gender || "Gender not provided"} · {dateLabel(resident.birthDate, dateFormat)}</small>
                      </div>
                      <span className={`resident-status ${resident.status === "Active" ? "is-active" : "is-inactive"}`}>
                        {resident.status ?? "Unknown"}
                      </span>
                    </div>
                    <p><b>Contact:</b> {resident.contactNumber ? formatMobileForDisplay(resident.contactNumber) : "Not provided"}</p>
                    {resident.address && <p><b>Address:</b> {resident.address}</p>}
                    <div className="resident-mobile-actions">
                      <Link href={`/residents/${resident.id}`}>View</Link>
                      <Link href={`/residents/${resident.id}/edit`}>Edit</Link>
                    </div>
                  </article>
                ))}
              </div>
            </>
          ) : (
            <div className="resident-empty-state">
              <span aria-hidden="true">R</span>
              <h3>{search || filter ? "No residents found" : "No residents registered yet"}</h3>
              <p>
                {search || filter
                  ? "Try adjusting your search or clear the current filter."
                  : "Start building the resident directory by adding the first resident record."}
              </p>
              {(search || filter) && <Link href="/residents">Clear Search and Filter</Link>}
            </div>
          )}

          {pages > 1 && (
            <nav className="resident-pagination" aria-label="Resident pages">
              <span>
                Showing {(data.page - 1) * data.pageSize + 1}–
                {Math.min(data.page * data.pageSize, data.total)} of {data.total}
              </span>
              <div>
                <Link
                  href={directoryUrl(search, filter, Math.max(1, data.page - 1))}
                  aria-disabled={data.page <= 1}
                  className={data.page <= 1 ? "is-disabled" : undefined}
                  tabIndex={data.page <= 1 ? -1 : undefined}
                >
                  Previous
                </Link>
                <span>Page {data.page} of {pages}</span>
                <Link
                  href={directoryUrl(search, filter, Math.min(pages, data.page + 1))}
                  aria-disabled={data.page >= pages}
                  className={data.page >= pages ? "is-disabled" : undefined}
                  tabIndex={data.page >= pages ? -1 : undefined}
                >
                  Next
                </Link>
              </div>
            </nav>
          )}
        </section>

        <footer className="resident-footer">
          <span>Barangay Esperanza Health Center</span>
          <span>Resident Records Management</span>
        </footer>
      </main>
    </div>
  );
}
