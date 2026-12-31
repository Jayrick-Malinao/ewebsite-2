import { formatDateValue } from "@/lib/date-format";
import { getDateFormat } from "@/features/settings/date-format";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import ResidentsHeader from "@/components/residents/ResidentsHeader";
import { getAnnouncements, type AnnouncementRow } from "@/features/announcements/queries";
import { targetLabel } from "@/features/announcements/display";
import { manilaToday } from "@/lib/dates";
import { homeForRole } from "@/lib/roles";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Announcements | Barangay Esperanza Health Center" };

function target(row: AnnouncementRow): string {
  return targetLabel(row.target_type);
}

function publishedLabel(value: string | null, format: string): { date: string; time: string } {
  const full = formatDateValue(value, format, true);
  const parts = full.split(/,\s(?=\d{1,2}:\d{2})/);
  return { date: parts[0], time: parts[1] ?? "" };
}

export default async function AnnouncementsPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await getSession();
  const dateFormat = await getDateFormat();
  if (!session) redirect("/login");
  if (!["System Administrator", "Official", "Health Worker"].includes(session.role)) redirect(homeForRole(session.role));
  const params = await searchParams;
  const rawPage = typeof params.page === "string" ? params.page : "";
  const parsedPage = /^\d+$/.test(rawPage) ? Number(rawPage) : 1;
  const page = Number.isSafeInteger(parsedPage) && parsedPage > 0 && parsedPage <= Math.floor(Number.MAX_SAFE_INTEGER / 3) ? parsedPage : 1;
  const { summary, recipientCount, announcements } = await getAnnouncements(page, manilaToday());
  const total = Number(summary.total);
  const pages = Math.ceil(total / 3);
  const statuses = [
    { label: "Published", count: Number(summary.published), color: "#168b70" },
    { label: "Draft", count: Number(summary.draft), color: "#e87928" },
    { label: "Archived", count: Number(summary.archived), color: "#9aa9a4" },
  ];
  const statusTotal = statuses.reduce((sum, item) => sum + item.count, 0);
  const publishedEnd = statusTotal ? statuses[0].count / statusTotal * 100 : 0;
  const draftEnd = statusTotal ? (statuses[0].count + statuses[1].count) / statusTotal * 100 : 0;
  const donut = statusTotal ? `conic-gradient(#168b70 0 ${publishedEnd}%, #e87928 ${publishedEnd}% ${draftEnd}%, #9aa9a4 ${draftEnd}% 100%)` : "#e2ece6";

  return <div className="resident-route pilot-admin">
    <ResidentsHeader name={session.name} role={session.role} title="Announcements" category="Communication" />
    <main className="resident-page">
      <div className="resident-page-heading households-heading">
        <div><h2>Manage Announcements</h2><p>Create and publish health center announcements for residents and registered households.</p></div>
        <Link href="/announcements/create" className="resident-button resident-button--primary">+&nbsp; New Announcement</Link>
      </div>
      <p className="households-notice" role="status">Recipient preview is available; publishing, deleting, and sending announcements or SMS are not available yet.</p>
      <section className="users-summary announcements-summary" aria-label="Announcement summary">
        {[["Total Announcements", total, "All records"], ["This Week", summary.this_week, "Created this week"], ["Important Notices", summary.important, "Important and urgent"], ["Recipients", recipientCount, "Across all announcements"]].map(([label, count, description]) => <article key={label} className="users-summary-card"><div><h3>{label}</h3><strong>{Number(count).toLocaleString("en-PH")}</strong><p>{description}</p></div><span className="households-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 11h4l9-5v12l-9-5H4v-2z" /></svg></span></article>)}
      </section>
      <div className="announcements-grid">
        <section className="resident-directory-card households-directory">
          <div className="resident-directory-heading"><div className="households-section-title"><span className="households-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 11h4l9-5v12l-9-5H4v-2z" /></svg></span><div><h3>Recent Announcements</h3><p>Latest health center updates and advisories.</p></div></div>{announcements.length > 0 && <span className="notification-showing">Showing {(page - 1) * 3 + 1} to {Math.min(page * 3, total)} of {total}</span>}</div>
          <div className="health-table-scroll"><table className="households-table announcement-table"><thead><tr><th>Announcement</th><th>Target</th><th>Recipient</th><th>Publish</th></tr></thead><tbody>
            {announcements.map((row) => {
              const published = publishedLabel(row.published_at, dateFormat);
              return <tr key={row.id}><td><strong><Link href={`/announcements/${row.id}`}>{row.title}</Link></strong><div><span className="users-role">{row.status}</span>{row.priority !== "Normal" && <span className="announcement-priority">{row.priority}</span>}</div><p>{row.message}</p>{row.creator && <small className="health-secondary">Created by <b>{row.creator}</b></small>}</td>
                <td><span className="users-role">{target(row)}</span>{row.target_type === "age_bracket" && row.min_age !== null && row.max_age !== null && <small className="health-secondary">Ages {row.min_age}–{row.max_age}</small>}</td>
                <td><strong>{Number(row.recipients_count)} residents</strong></td><td><strong>{published.date}</strong><small className="health-secondary">{published.time}</small></td></tr>;
            })}
          </tbody></table></div>
          <div className="health-mobile-list">{announcements.map((row) => <article className="health-mobile-card" key={row.id}><strong><Link href={`/announcements/${row.id}`}>{row.title}</Link></strong><p><span className="users-role">{row.status}</span></p><p>{row.message}</p><div className="health-mobile-details"><p><b>Target:</b> {target(row)}</p><p><b>Recipients:</b> {Number(row.recipients_count)} residents</p><p><b>Published:</b> {publishedLabel(row.published_at, dateFormat).date}</p></div></article>)}</div>
          {announcements.length === 0 && <div className="resident-empty-state"><h3>No announcements yet</h3></div>}
          {pages > 1 && <nav className="resident-pagination" aria-label="Announcement pages"><span>Page {page} of {pages}</span><div>
            {page > 1 && <Link href={page === 2 ? "/announcements" : `/announcements?page=${page - 1}`}>Previous</Link>}
            {page < pages && <Link href={`/announcements?page=${page + 1}`}>Next</Link>}
          </div></nav>}
        </section>
        <aside className="announcements-aside">
          <section className="households-search announcements-overview"><div className="households-section-title"><span className="households-icon" aria-hidden="true">▥</span><div><h3>Announcement Overview</h3></div></div>
            <div className="announcement-chart"><div className="announcement-donut" style={{ background: donut }}><div><strong>{statusTotal.toLocaleString("en-PH")}</strong><small>Total</small></div></div><ul>{statuses.map((item) => <li key={item.label}><span style={{ background: item.color }} aria-hidden="true" /><div>{item.label}<small>{item.count} ({statusTotal ? (item.count / statusTotal * 100).toFixed(1) : "0.0"}%)</small></div></li>)}</ul></div>
          </section>
          <section className="announcements-info"><h3>Quick Info</h3><p>Keep the community informed with timely health updates and reminders.</p><strong>SMS Credits: Unavailable</strong><p>SMS balance integration has not been ported.</p></section>
        </aside>
      </div>
    </main>
  </div>;
}
