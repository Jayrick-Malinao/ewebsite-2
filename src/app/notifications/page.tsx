import { formatDateValue } from "@/lib/date-format";
import { getDateFormat } from "@/features/settings/date-format";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import ResidentsHeader from "@/components/residents/ResidentsHeader";
import MarkAllReadForm from "@/components/notifications/MarkAllReadForm";
import CloseDetailsButton from "@/components/notifications/CloseDetailsButton";
import ResidentSearchInput from "@/components/residents/ResidentSearchInput";
import { suggestNotificationTexts } from "@/features/notifications/suggestions";
import { markAllNotificationsRead, markNotificationRead } from "@/features/notifications/actions";
import { getNotifications, type NotificationData } from "@/features/notifications/queries";
import { homeForRole } from "@/lib/roles";
import { getSession } from "@/lib/session";
import "@/styles/households.css";
import "@/styles/notifications.css";

export const metadata: Metadata = { title: "Notifications | Barangay Esperanza Health Center" };
const PAGE_SIZE = 3;

function BellIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></svg>;
}

function text(data: NotificationData, key: string, fallback = "—"): string {
  const value = data[key];
  return typeof value === "string" || typeof value === "number" ? String(value) : fallback;
}

function dateLabel(value: string | null, format: string): string {
  return formatDateValue(value, format, true);
}

function NotificationDetails({ data }: { data: NotificationData }) {
  const type = text(data, "type", "general");
  if (type === "schedule_event") {
    const start = text(data, "start_time", "");
    const end = text(data, "end_time", "");
    const fields = [
      ["Event", text(data, "event_title")], ["Type", text(data, "event_type")],
      ["Date", text(data, "event_date")], ["Time", start ? `${start}${end ? ` – ${end}` : ""}` : "All day"],
      ...(data.location ? [["Location", text(data, "location")]] : []),
    ];
    return <dl className="notification-extra">{fields.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>;
  }
  if (type === "medical_inventory_expiry") {
    const alerts: Record<string, string> = { "1_month": "1 month before expiry", "15_days": "15 days before expiry", "7_days": "7 days before expiry", expiry: "Expires today" };
    const alert = text(data, "alert_type", "");
    return <dl className="notification-extra">
      {[["Medicine / Supply", text(data, "medicine_name")], ["Expiry Date", text(data, "expiry_date")], ["Quantity", text(data, "quantity")]].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      {alert && <div><dt>Alert</dt><dd>{alerts[alert] ?? "Expiry alert"}</dd></div>}
    </dl>;
  }
  return null;
}

export default async function NotificationsPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await getSession();
  const dateFormat = await getDateFormat();
  if (!session) redirect("/login");
  if (!["System Administrator", "Official", "Health Worker"].includes(session.role)) redirect(homeForRole(session.role));
  const params = await searchParams;
  const pageValue = typeof params.page === "string" ? params.page : "";
  const parsedPage = /^\d+$/.test(pageValue) ? Number(pageValue) : 1;
  const page = Number.isSafeInteger(parsedPage) && parsedPage > 0 && parsedPage <= Math.floor(Number.MAX_SAFE_INTEGER / PAGE_SIZE) ? parsedPage : 1;
  const searchValue = typeof params.search === "string" ? params.search.trim().slice(0, 100) : "";
  const { notifications, total, matched, unread } = await getNotifications(session.userId, page, PAGE_SIZE, searchValue);
  const pages = Math.ceil(matched / PAGE_SIZE);
  const pageHref = (target: number) => {
    const query = new URLSearchParams();
    if (searchValue) query.set("search", searchValue);
    if (target > 1) query.set("page", String(target));
    const qs = query.toString();
    return qs ? `/notifications?${qs}` : "/notifications";
  };

  return <div className="resident-route pilot-admin">
    <ResidentsHeader name={session.name} role={session.role} title="Notifications" />
    <main className="resident-page">
      <div className="resident-page-heading households-heading">
        <div><p className="resident-eyebrow">Notification Center</p><h2>All Notifications</h2><p>View schedule reminders, medical inventory alerts, and other system notifications.</p></div>
        {unread > 0 && <MarkAllReadForm action={markAllNotificationsRead} page={page} />}
      </div>
      <section className="notification-summary">
        <article><div><h3>Total Notifications</h3><strong>{total.toLocaleString("en-PH")}</strong></div><span className="households-icon"><BellIcon /></span></article>
        <article><div><h3>Unread Notifications</h3><strong>{unread.toLocaleString("en-PH")}</strong></div><span className="households-icon"><BellIcon /></span></article>
      </section>
      <section className="resident-directory-card notification-list">
        <div className="resident-directory-heading">
          <div className="households-section-title"><span className="households-icon"><BellIcon /></span><div><h3>Notification History</h3><p>Your latest system notifications</p></div></div>
          {notifications.length > 0 && <span className="notification-showing">Showing {((page - 1) * PAGE_SIZE + 1).toLocaleString("en-PH")} – {Math.min(page * PAGE_SIZE, matched).toLocaleString("en-PH")} of {matched.toLocaleString("en-PH")}</span>}
        </div>
        <form method="get" action="/notifications" className="notification-search" role="search">
          <ResidentSearchInput defaultValue={searchValue} suggest={suggestNotificationTexts} placeholder="Search title or message..." label="Search notifications" />
          <button type="submit" className="resident-button resident-button--primary">Search</button>
          {searchValue && <Link href="/notifications" className="resident-button resident-button--secondary">Clear</Link>}
        </form>
        {notifications.map((item) => {
          const title = text(item.data, "title", "Notification");
          const message = text(item.data, "message", "You have a new notification.");
          const type = text(item.data, "type", "general");
          const received = dateLabel(item.createdAt, dateFormat);
          const related = item.data.event_id ?? item.data.record_id;
          return <article className={`notification-item${item.isUnread ? " is-unread" : ""}`} key={item.id}>
            <span className="notification-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 7.5h.01" /></svg></span>
            <div className="notification-content">
              <div className="notification-title"><h4>{title}</h4><span className={item.isUnread ? "notification-badge is-unread" : "notification-badge"}>{item.isUnread ? "Unread" : "Read"}</span></div>
              <p>{message}</p>
              <NotificationDetails data={item.data} />
              <div className="notification-actions">
                <time>{received}</time>
                <div>
                  <details className="notification-view">
                    <summary>View</summary>
                    <div className="notification-expanded">
                      <div className="notification-expanded-head"><strong>{title}</strong><CloseDetailsButton /></div><p>{message}</p>
                      <dl className="notification-extra"><div><dt>Type</dt><dd>{type}</dd></div><div><dt>Read status</dt><dd>{item.isUnread ? "Unread" : "Read"}</dd></div><div><dt>Received</dt><dd>{received}</dd></div>{(typeof related === "number" || typeof related === "string") && <div><dt>Related record</dt><dd>{related}</dd></div>}</dl>
                    </div>
                  </details>
                  {item.isUnread ? <form action={markNotificationRead}><input type="hidden" name="id" value={item.id} /><input type="hidden" name="page" value={page} /><button type="submit">✓ Mark as read</button></form> : <span className="notification-already-read">✓ Already read</span>}
                </div>
              </div>
            </div>
          </article>;
        })}
        {notifications.length === 0 && <div className="resident-empty-state"><h3>No notifications yet</h3><p>You don&apos;t have any system notifications at the moment. Schedule reminders and medical inventory alerts will appear here.</p></div>}
        {pages > 1 && <nav className="resident-pagination" aria-label="Notification pages"><span>Page {page} of {pages}</span><div>
          {page > 1 && <Link href={pageHref(page - 1)}>Previous</Link>}
          {page < pages && <Link href={pageHref(page + 1)}>Next</Link>}
        </div></nav>}
      </section>
    </main>
  </div>;
}
