import { getDateFormat } from "@/features/settings/date-format";
import { formatDateValue } from "@/lib/date-format";
import SearchClearLink from "@/components/ui/SearchClearLink";
import Link from "next/link";
import { redirect } from "next/navigation";
import ResidentsHeader from "@/components/residents/ResidentsHeader";
import ResidentSearchInput from "@/components/residents/ResidentSearchInput";
import { suggestHealthRecordNames, suggestHealthVisitNames } from "@/features/health-directory/suggestions";
import RecordActions from "@/components/health-records/RecordActions";
import VisitActions from "@/components/health-visits/VisitActions";
import { getHealthDirectory, type HealthDirectoryKind, type HealthDirectoryRow } from "@/features/health-directory/queries";
import { formatMobileForDisplay, splitBarangayAddress } from "@/features/residents/validation";
import { homeForRole } from "@/lib/roles";
import { getSession } from "@/lib/session";

function directoryUrl(path: string, search: string, page = 1): string {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `${path}?${query}` : path;
}

function residentName(row: HealthDirectoryRow): string {
  return [row.first_name, row.middle_name, `${row.last_name}${row.suffix ? `, ${row.suffix}` : ""}`].filter(Boolean).join(" ");
}

function visitDate(value: string | null, format: string): { date: string; time: string } {
  if (!value) return { date: "—", time: "" };
  const date = new Date(`${value.replace(" ", "T")}+08:00`);
  if (Number.isNaN(date.getTime())) throw new Error("Invalid health visit date.");
  return {
    date: formatDateValue(value.slice(0, 10), format),
    time: new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Manila", hour: "2-digit", minute: "2-digit" }).format(date),
  };
}

export default async function HealthDirectory({ kind, searchParams }: {
  kind: HealthDirectoryKind;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await getSession();
  if (!session) redirect("/login");
  if (!["System Administrator", "Official", "Health Worker"].includes(session.role)) redirect(homeForRole(session.role));
  const dateFormat = await getDateFormat();
  const params = await searchParams;
  const rawSearch = typeof params.search === "string" ? params.search : "";
  const error = rawSearch.length > 255;
  const search = error ? "" : rawSearch.trim();
  const rawPage = typeof params.page === "string" ? params.page : "";
  const parsedPage = /^\d+$/.test(rawPage) ? Number(rawPage) : 1;
  const page = Number.isSafeInteger(parsedPage) && parsedPage > 0 && parsedPage <= Math.floor(Number.MAX_SAFE_INTEGER / 10) ? parsedPage : 1;
  const { rows, total } = await getHealthDirectory(kind, search, page);
  const pages = Math.ceil(total / 10);
  const records = kind === "records";
  const title = records ? "Health Records" : "Health Visit Records";
  const path = records ? "/health-records" : "/health-visits";

  return <div className="resident-route pilot-admin">
    <ResidentsHeader name={session.name} role={session.role} title={title} />
    <main className="resident-page">
      <div className="resident-page-heading households-heading">
        <div><h2>{title}</h2><p>{records ? "Manage and maintain medical information registered with Barangay Esperanza Health Center." : "Record, review, and manage consultations and health center visits of Barangay Esperanza residents."}</p></div>
        <Link className="resident-button resident-button--primary" href={records ? "/health-records/create" : "/health-visits/create"}>{records ? "Add Health Record" : "+  Record Health Visit"}</Link>
      </div>
      {error && <p className="resident-alert resident-alert--error" role="alert">The search may not be greater than 255 characters.</p>}
      <div className={records ? "resident-directory-tools" : ""}>
        <form method="get" action={path} className="resident-search-card health-search">
          <ResidentSearchInput defaultValue={search} suggest={records ? suggestHealthRecordNames : suggestHealthVisitNames} />
          <button type="submit" className="resident-button resident-button--primary">Search</button>
          {search && <SearchClearLink href={path}>Clear</SearchClearLink>}
        </form>
        {records && <article className="resident-summary-card"><div><small>Records</small><strong>{total.toLocaleString("en-PH")}</strong><p>Registered health records</p></div></article>}
      </div>
      <section className="resident-directory-card households-directory health-directory">
        {records && <div className="resident-directory-heading"><div><h3>Health Record Directory</h3><p>Medical information currently registered in the system.</p></div></div>}
        {rows.length > 0 && <>
          <div className="health-table-scroll"><table className="households-table">
            <thead><tr><th>Resident</th><th>{records ? "Purok" : "Visit Date"}</th><th>{records ? "Status" : "Visit Type"}</th><th><span className="household-sr-only">Actions</span></th></tr></thead>
            <tbody>{rows.map((row) => {
              const date = visitDate(row.visit_date, dateFormat);
              return <tr key={row.id}><td><div className="users-person"><span aria-hidden="true">{row.first_name.slice(0, 1).toUpperCase()}{row.last_name.slice(0, 1).toUpperCase()}</span><div><strong>{residentName(row)}</strong><small>Resident {records ? "ID " : ""}#{row.resident_id}</small></div></div></td>
                <td>{records ? splitBarangayAddress(row.household_address).purok ?? "—" : <><strong>{date.date}</strong><small className="health-secondary">{date.time}</small></>}</td>
                <td>{records ? <span className={`resident-status ${row.status === "Active" ? "is-active" : "is-inactive"}`}>{row.status}</span> : <span className="users-role">{row.visit_type || "Not specified"}</span>}</td><td>{records ? <RecordActions id={row.id} /> : <VisitActions id={row.id} />}</td></tr>;
            })}</tbody>
          </table></div>
          <div className="health-mobile-list">{rows.map((row) => {
            const date = visitDate(row.visit_date, dateFormat);
            return <article className="health-mobile-card" key={row.id}>
              <div className="users-person"><span aria-hidden="true">{row.first_name.slice(0, 1).toUpperCase()}{row.last_name.slice(0, 1).toUpperCase()}</span><div><strong>{residentName(row)}</strong><small>Resident #{row.resident_id}</small></div></div>
              {records ? <div className="health-mobile-details"><p><b>Purok:</b> {splitBarangayAddress(row.household_address).purok ?? "—"}</p><p><b>Blood type:</b> {row.blood_type || "—"}</p><p><b>Allergies:</b> {row.allergies || "None recorded"}</p><p><b>Chronic conditions:</b> {row.chronic_conditions || "None recorded"}</p>{row.emergency_contact_name && <p><b>Emergency contact:</b> {row.emergency_contact_name} {row.emergency_contact_number && `· ${formatMobileForDisplay(row.emergency_contact_number)}`}</p>}<RecordActions id={row.id} /></div>
                : <div className="health-mobile-details"><p><b>Visit date:</b> {date.date} {date.time}</p><p><b>Visit type:</b> {row.visit_type || "Not specified"}</p><VisitActions id={row.id} /></div>}
            </article>;
          })}</div>
        </>}
        {rows.length === 0 && <div className="resident-empty-state health-empty"><span aria-hidden="true">+</span><h3>{search ? `No ${records ? "health records" : "health visits"} found` : records ? "No health records registered yet" : "No health visits recorded yet"}</h3><p>{search ? "No records match your search." : records ? "Start maintaining resident medical information by adding the first health record." : "Health visits will appear here when recorded."}</p>{records && <Link className="resident-button resident-button--primary" href={search ? path : "/health-records/create"}>{search ? "Clear Search" : "Add First Health Record"}</Link>}</div>}
        {pages > 1 && <nav className="resident-pagination" aria-label={`${title} pages`}><span>Page {page} of {pages}</span><div>
          {page > 1 && <Link href={directoryUrl(path, search, page - 1)}>Previous</Link>}
          {page < pages && <Link href={directoryUrl(path, search, page + 1)}>Next</Link>}
        </div></nav>}
      </section>
    </main>
  </div>;
}
