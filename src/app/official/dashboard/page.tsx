import type { Metadata } from "next";
import Link from "next/link";
import DashboardPageHeader from "@/components/dashboard/DashboardPageHeader";
import DashboardQuickActions from "@/components/dashboard/DashboardQuickActions";
import { getOfficialDashboardData } from "@/features/dashboards/queries";

export const metadata: Metadata = {
  title: "Official Dashboard | Barangay Esperanza Health Center",
};

const quickActions = [
  { label: "Maternal Care", href: "/maternal-care", icon: "care", color: "pink" },
] as const;

export default async function OfficialDashboardPage() {
  const data = await getOfficialDashboardData();
  const cards = [
    { label: "Residents", value: data.totalResidents, detail: "Total" },
    { label: "Households", value: data.totalHouseholds, detail: "Total" },
    { label: "Upcoming Events", value: data.upcomingEventsCount, detail: "Upcoming" },
    { label: "Announcements", value: data.announcementCount, detail: "Total" },
  ];

  return (
    <main className="dash-page">
      <DashboardPageHeader
        roleLabel="Barangay Official"
        description="Monitor barangay residents, households, schedules, and health center activities."
        todayLabel={data.todayLabel}
      />

      <section className="dash-overview">
        {cards.map((card) => (
          <article className="dash-overview-card" key={card.label}>
            <span>{card.detail}</span>
            <h2>{card.label}</h2>
            <p>{card.value.toLocaleString("en-PH")}</p>
          </article>
        ))}
      </section>

      <DashboardQuickActions
        description="Access health center services."
        variant="official"
        actions={quickActions}
      />

      <section className="dash-panel">
        <div className="dash-panel-heading">
          <div>
            <h2>Upcoming Schedule</h2>
            <p>Community and health center activities</p>
          </div>
          <a href="/schedule">View all</a>
        </div>
        <div className="dash-record-list">
          {data.upcomingEvents.length ? (
            data.upcomingEvents.map((event) => (
              <div className="dash-event-row" key={event.id}>
                <div className="dash-event-date">
                  <span>{new Date(`${event.eventDate}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", timeZone: "UTC" })}</span>
                  <strong>{event.eventDate.slice(8, 10)}</strong>
                </div>
                <div className="dash-event-details">
                  <strong>{event.title}</strong>
                  <span>{event.eventType}{event.location ? ` · ${event.location}` : ""}</span>
                </div>
                <div className="dash-event-time">
                  <time dateTime={event.eventDate}>{event.eventDate}</time>
                  {event.startTime && <span>{event.startTime}</span>}
                </div>
              </div>
            ))
          ) : (
            <p className="dash-empty">There are no scheduled activities at the moment.</p>
          )}
        </div>
      </section>

      <section className="dash-two-column">
        <article className="dash-panel">
          <div className="dash-panel-heading">
            <div>
              <h2>Recent Residents</h2>
              <p>Recently registered residents</p>
            </div>
            <Link href="/residents">View all</Link>
          </div>
          <div className="dash-record-list">
            {data.recentResidents.length ? (
              data.recentResidents.map((resident) => (
                <div className="dash-record-row" key={resident.id}>
                  <div>
                    <strong>{resident.fullName}</strong>
                    <span>{resident.createdAt || "Recently added"}</span>
                  </div>
                  <span className="dash-avatar-initial">{resident.firstName.slice(0, 1).toUpperCase()}</span>
                </div>
              ))
            ) : (
              <p className="dash-empty">Registered residents will appear here.</p>
            )}
          </div>
        </article>

        <article className="dash-panel">
          <div className="dash-panel-heading">
            <div>
              <h2>Community Announcements</h2>
              <p>Latest announcements from the health center</p>
            </div>
            <Link href="/announcements">View all</Link>
          </div>
          <div className="dash-announcement-grid">
            {data.announcements.length ? (
              data.announcements.map((announcement) => (
                <article className="dash-announcement-card" key={announcement.id}>
                  <span>
                    Announcement
                    {announcement.createdAt ? ` · ${announcement.createdAt}` : ""}
                  </span>
                  <h3>{announcement.title}</h3>
                  <p>No announcement details available.</p>
                </article>
              ))
            ) : (
              <p className="dash-empty">Published announcements will appear here.</p>
            )}
          </div>
        </article>
      </section>

      <aside className="dash-database-notice">
        <strong>Shared Health Center Database</strong>
        <p>
          Community information is shared across authorized system roles. Updates made by
          health center personnel are reflected in the same central database.
        </p>
      </aside>

      <footer className="dash-page-footer dash-page-footer--center">
        Barangay Esperanza Health Center <span aria-hidden="true">•</span> Community Monitoring System
      </footer>
    </main>
  );
}
