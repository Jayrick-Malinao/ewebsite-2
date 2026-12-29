import { formatDateValue } from "@/lib/date-format";
import { getDateFormat } from "@/features/settings/date-format";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import ResidentsHeader from "@/components/residents/ResidentsHeader";
import { getAuditLogs } from "@/features/audit-logs/queries";
import { auditFilterError, type AuditFilters } from "@/features/audit-logs/validation";
import { homeForRole } from "@/lib/roles";
import { getSession } from "@/lib/session";
import "@/styles/households.css";
import "@/styles/health-visits.css";
import "@/styles/reports.css";
import "@/styles/audit-logs.css";
import AuditIcon from "@/components/audit-logs/AuditIcon";
import AuditFilter from "@/components/audit-logs/AuditFilter";

export const metadata: Metadata = { title: "Audit Logs | Barangay Esperanza Health Center" };
function label(value: string) { return value.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase()); }
function dateLabel(value: string | null, format: string): string {
  return formatDateValue(value, format, true);
}
function pageUrl(filters: AuditFilters, page: number): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) if (value) params.set(key, value);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/audit-logs?${query}` : "/audit-logs";
}
export default async function AuditLogsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const session = await getSession();
  const dateFormat = await getDateFormat();
  if (!session) redirect("/login");
  if (session.role !== "System Administrator") redirect(homeForRole(session.role));
  const input = await searchParams;
  const read = (key: string) => typeof input[key] === "string" ? (input[key] as string).trim() : "";
  const filters: AuditFilters = { search: read("search"), action: read("action"), module: read("module"), date_from: read("date_from"), date_to: read("date_to") };
  const error = auditFilterError(filters);
  const rawPage = read("page");
  const pageNumber = /^\d+$/.test(rawPage) ? Number(rawPage) : 1;
  const page = Number.isSafeInteger(pageNumber) && pageNumber > 0 && pageNumber <= Math.floor(Number.MAX_SAFE_INTEGER / 20) ? pageNumber : 1;
  const data = error ? null : await getAuditLogs(filters, page);
  const pages = data ? Math.ceil(data.total / 5) : 0;
  return <div className="resident-route pilot-admin"><ResidentsHeader name={session.name} role={session.role} title="Audit Logs" /><main className="resident-page">
    <div className="resident-page-heading households-heading"><div><p className="resident-eyebrow">System Activity</p><h2>System Audit Trail</h2><p>Review important system activities performed by authorized users, including authentication and record changes.</p></div></div>
    {error && <p className="resident-alert resident-alert--error" role="alert">{error}</p>}
    {data && <section className="users-summary">{[["Total Logs", data.total.toLocaleString("en-PH")], ["Current Page", String(data.rows.length)], ["Latest Activity", data.rows[0] ? dateLabel(data.rows[0].created_at, dateFormat) : "No activity"]].map(([title, value]) => <article className="users-summary-card" key={title}><div><h3><span className="audit-icon-tile"><AuditIcon name={title === "Total Logs" ? "total" : title === "Current Page" ? "page" : "latest"} /></span>{title}</h3><strong>{value.split(/,\s(?=\d{1,2}:\d{2})/).map((part) => <span key={part}>{part}</span>)}</strong></div></article>)}</section>}
    <AuditFilter><div className="audit-filter-head"><h3>Filter Audit Logs</h3><p>Search and filter recorded system activity.</p></div>
      <form className="visit-fields" method="get" action="/audit-logs">
        <label className="resident-form-field"><span>Search</span><input name="search" maxLength={255} defaultValue={filters.search} placeholder="User, action, module, IP..." /></label>
        <label className="resident-form-field"><span>Action</span><select name="action" defaultValue={filters.action}><option value="">All Actions</option>{filters.action && !data?.actions.includes(filters.action) && <option value={filters.action}>{label(filters.action)}</option>}{data?.actions.map((action) => <option value={action} key={action}>{label(action)}</option>)}</select></label>
        <label className="resident-form-field"><span>Module</span><select name="module" defaultValue={filters.module}><option value="">All Modules</option>{filters.module && !data?.modules.includes(filters.module) && <option value={filters.module}>{filters.module}</option>}{data?.modules.map((module) => <option key={module}>{module}</option>)}</select></label>
        <label className="resident-form-field"><span>From</span><input name="date_from" type="date" defaultValue={filters.date_from} /></label>
        <label className="resident-form-field"><span>To</span><input name="date_to" type="date" defaultValue={filters.date_to} /></label>
        <div className="visit-form-actions"><button type="submit" className="resident-button resident-button--primary">Apply Filters</button><Link href="/audit-logs" className="resident-button resident-button--secondary">Clear</Link></div>
      </form></AuditFilter>
    {data && <section className="resident-directory-card households-directory"><div className="resident-directory-heading"><div><h3 className="audit-title"><span className="audit-icon-tile"><AuditIcon name="activity" /></span>Activity History</h3><p>Showing {data.rows.length ? (page - 1) * 5 + 1 : 0} to {data.rows.length ? (page - 1) * 5 + data.rows.length : 0} of {data.total} records</p></div></div>
      <div className="health-table-scroll"><table className="households-table audit-table"><thead><tr><th>Date &amp; Time</th><th>User</th><th>Action</th><th>Module</th><th>Description</th></tr></thead><tbody>
        {data.rows.map((row) => <tr key={row.id}><td className="audit-date">{dateLabel(row.created_at, dateFormat).split(/,\s(?=\d{1,2}:\d{2})/).map((part) => <span key={part}>{part}</span>)}</td><td className="audit-user"><span className="audit-avatar" aria-hidden="true">{(row.name || "S").slice(0, 1).toUpperCase()}</span><span className="audit-user-text"><strong>{row.name || "System"}</strong>{row.email && <small className="health-secondary">{row.email}</small>}</span></td><td><span className="users-role">{label(row.action)}</span></td><td>{row.module || "—"}</td><td>{row.description || "No description provided."}</td></tr>)}
      </tbody></table></div>
      <div className="health-mobile-list">{data.rows.map((row) => <article className="health-mobile-card" key={row.id}><strong>{row.description || "System activity"}</strong><p>{dateLabel(row.created_at, dateFormat)}</p><span className="users-role">{label(row.action)}</span><div className="health-mobile-details"><p><b>User:</b> {row.name || "System"}</p><p><b>Module:</b> {row.module || "—"}</p></div></article>)}</div>
      {!data.rows.length && <div className="resident-empty-state"><h3>No audit logs found</h3><p>Try adjusting your filters or wait for new system activity.</p></div>}
      {pages > 1 && <nav className="resident-pagination" aria-label="Audit log pages"><span>Page {page} of {pages}</span><div>{page > 1 && <Link className="reports-button reports-button--ghost" href={pageUrl(filters, page - 1)}>Previous</Link>}{page < pages && <Link className="reports-button reports-button--ghost" href={pageUrl(filters, page + 1)}>Next</Link>}</div></nav>}
    </section>}
  </main></div>;
}
