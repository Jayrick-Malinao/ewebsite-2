import { getRecordsPerPage } from "@/features/settings/records-per-page";
import SearchClearLink from "@/components/ui/SearchClearLink";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import ResidentsHeader from "@/components/residents/ResidentsHeader";
import StaffActions from "@/components/users/StaffActions";
import StaffSearchInput from "@/components/users/StaffSearchInput";
import UsersNotice from "@/components/users/UsersNotice";
import MenuDismiss from "@/components/users/MenuDismiss";
import { getStaffDirectory } from "@/features/users/queries";
import { readUsersNotice } from "@/features/users/notice";
import { homeForRole } from "@/lib/roles";
import { getSession } from "@/lib/session";
import "@/styles/health-visits.css";

export const metadata: Metadata = { title: "Users | Barangay Esperanza Health Center" };

function directoryUrl(search: string, role: string, status: string, page = 1): string {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (role) params.set("role", role);
  if (status) params.set("status", status);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/users?${query}` : "/users";
}

export default async function UsersPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "System Administrator") redirect(homeForRole(session.role));
  const params = await searchParams;
  const value = (key: string): string => {
    const item = params[key];
    return typeof item === "string" ? item : "";
  };
  const rawSearch = value("search");
  const rawRole = value("role");
  const rawStatus = value("status");
  const errors = [
    rawSearch.length > 255 ? "The search may not be greater than 255 characters." : "",
    rawRole && !["Health Worker", "Official"].includes(rawRole) ? "The selected role is invalid." : "",
    rawStatus && !["active", "inactive"].includes(rawStatus) ? "The selected status is invalid." : "",
  ].filter(Boolean);
  const search = rawSearch.length > 255 ? "" : rawSearch.trim();
  const role = ["Health Worker", "Official"].includes(rawRole) ? rawRole : "";
  const status = ["active", "inactive"].includes(rawStatus) ? rawStatus : "";
  const rawPage = value("page");
  const parsedPage = /^\d+$/.test(rawPage) ? Number(rawPage) : 1;
  const pageSize = await getRecordsPerPage();
  const page = Number.isSafeInteger(parsedPage) && parsedPage > 0 && parsedPage <= Math.floor(Number.MAX_SAFE_INTEGER / pageSize) ? parsedPage : 1;
  const { users, total, summary } = await getStaffDirectory(search, role, status, page);
  const pages = Math.ceil(total / pageSize);
  const cookieNotice = await readUsersNotice();
  const notice = cookieNotice ?? (search && total === 0 ? { tone: "info" as const, message: "No records matched your search." } : null);

  return <div className="resident-route users-route pilot-admin">
        <UsersNotice notice={notice} persist={cookieNotice !== null} />
        <MenuDismiss />
    <ResidentsHeader name={session.name} title="User Management" />
    <main className="resident-page">
      <div className="resident-page-heading households-heading">
        <div><h2>User Management</h2><p>Manage Health Worker and Barangay Official staff accounts for the Barangay Esperanza Health Center.</p></div>
        <Link href="/users/create" className="resident-button resident-button--primary">+&nbsp; Add Staff Account</Link>
      </div>
      {errors.map((error) => <p className="resident-alert resident-alert--error" role="alert" key={error}>{error}</p>)}
      <div className="users-summary">
        {[
          ["Total Staff", summary.total, "Managed staff accounts"],
          ["Health Workers", summary.health_workers, "Health center personnel"],
          ["Barangay Officials", summary.officials, "Barangay personnel"],
        ].map(([label, count, description]) => <article key={label} className="users-summary-card">
          <div><h3>{label}</h3><strong>{Number(count).toLocaleString("en-PH")}</strong><p>{description}</p></div>
          <span className="households-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="8" r="3" /><path d="M5 20v-1a7 7 0 0 1 14 0v1z" /></svg></span>
        </article>)}
      </div>
      <section className="households-search">
        <div className="households-section-title"><span className="households-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 6h16M7 12h10M10 18h4" /></svg></span><div><h3>Filter Staff Accounts</h3><p>Search and filter registered staff accounts.</p></div></div>
        <form method="get" action="/users" className="users-filter-form">
          <label htmlFor="staff-search">Search</label>
          <div className="households-search-form">
            <StaffSearchInput defaultValue={search} />
            <button type="submit" className="resident-button resident-button--primary">Search</button>
            <details className="users-filter">
              <summary className="resident-button resident-button--primary">Filter <span aria-hidden="true"></span></summary>
              <div>
                <label htmlFor="staff-role">Role</label>
                <select id="staff-role" name="role" defaultValue={role}><option value="">All Roles</option><option>Health Worker</option><option>Official</option></select>
                <label htmlFor="staff-status">Status</label>
                <select id="staff-status" name="status" defaultValue={status}><option value="">All Statuses</option><option value="active">Active</option><option value="inactive">Inactive</option></select>
                <button type="submit" className="resident-button resident-button--primary">Apply filters</button>
              </div>
            </details>
            {(search || role || status) && <SearchClearLink href="/users">Clear</SearchClearLink>}
          </div>
        </form>
      </section>
      <section className="resident-directory-card households-directory">
        <div className="resident-directory-heading">
          <div className="households-section-title"><span className="households-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="8" r="3" /><path d="M5 20v-1a7 7 0 0 1 14 0v1z" /></svg></span><div><h3>Staff Accounts</h3><p>Health Worker and Barangay Official accounts.</p></div></div>
          <span className="households-count">{total.toLocaleString("en-PH")} {total === 1 ? "account" : "accounts"}</span>
        </div>
        <div className="users-table-scroll">
          <table className="households-table users-table">
            <thead><tr><th>Staff</th><th>Role</th><th>Status</th><th><span className="household-sr-only">Actions</span></th></tr></thead>
            <tbody>{users.map((user) => <tr key={user.id}>
              <td><div className="users-person"><span aria-hidden="true">{user.name.slice(0, 1).toUpperCase()}</span><div><strong>{user.name}</strong><small>{user.email}</small></div></div></td>
              <td><span className={user.role === "Official" ? "users-role users-role--official" : "users-role"}>{user.role}</span></td>
              <td><span className={`resident-status ${user.status === "active" ? "is-active" : "is-inactive"}`}><i aria-hidden="true" />{user.status === "active" ? "Active" : "Inactive"}</span></td>
              <td><StaffActions id={user.id} name={user.name} status={user.status} /></td>
            </tr>)}</tbody>
          </table>
        </div>
        <div className="users-mobile-list">
          {users.map((user) => <article className="users-mobile-card" key={user.id}>
            <div className="users-mobile-title">
              <div className="users-person"><span aria-hidden="true">{user.name.slice(0, 1).toUpperCase()}</span><div><strong>{user.name}</strong><small>{user.email}</small></div></div>
              <span className={`resident-status ${user.status === "active" ? "is-active" : "is-inactive"}`}>{user.status === "active" ? "Active" : "Inactive"}</span>
            </div>
            <div className="users-mobile-role"><small>Role</small><span className={user.role === "Official" ? "users-role users-role--official" : "users-role"}>{user.role}</span></div>
            <StaffActions id={user.id} name={user.name} status={user.status} />
          </article>)}
        </div>
        {users.length === 0 && <div className="resident-empty-state"><h3>No staff accounts found</h3><p>No staff accounts match your search or filters.</p></div>}
        {pages > 1 && <nav className="resident-pagination" aria-label="Staff pages"><span>Showing {Math.min((page - 1) * pageSize + 1, total)}–{Math.min(page * pageSize, total)} of {total}</span><div>
          {page > 1 && <Link href={directoryUrl(search, role, status, page - 1)}>Previous</Link>}
          <span>Page {page} of {pages}</span>
          {page < pages && <Link href={directoryUrl(search, role, status, page + 1)}>Next</Link>}
        </div></nav>}
      </section>
    </main>
  </div>;
}