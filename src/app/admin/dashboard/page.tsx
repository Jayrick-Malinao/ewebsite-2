import type { Metadata } from "next";
import Link from "next/link";
import AdminDashboardCharts from "@/components/dashboard/AdminDashboardCharts";
import DashboardPageHeader from "@/components/dashboard/DashboardPageHeader";
import DashboardQuickActions from "@/components/dashboard/DashboardQuickActions";
import { getAdminDashboardData } from "@/features/dashboards/queries";
import { Card } from "@/components/ui";
import { ageAt } from "@/lib/dates";
import { ICON_PATHS, type IconName } from "@/lib/dashboard-nav";
import "@/styles/design-system.css";
import "@/styles/design-pilot.css";
import "@/styles/neumorphic-pilot.css";

export const metadata: Metadata = {
  title: "Administrator Dashboard | Barangay Esperanza Health Center",
};

const quickActions = [
  { label: "Record Visit", href: "/health-visits/create", icon: "activity", color: "orange" },
  { label: "Maternal Care", href: "/maternal-care", icon: "care" },
  { label: "Households", href: "/households", icon: "household" },
  { label: "Senior Citizens", href: "/senior-citizens", icon: "care" },
  { label: "Reports", href: "/reports", icon: "report" },
  { label: "Immunizations", href: "/immunizations", icon: "vaccine" },
  { label: "Analytics", href: "/analytics", icon: "chart" },
] as const;

function DashboardIcon({ name }: { name: IconName }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICON_PATHS[name].map((path) => <path key={path} d={path} />)}</svg>;
}

export default async function AdminDashboardPage() {
  const data = await getAdminDashboardData();
  const cards: { label: string; value: number; caption: string; icon: IconName; accent?: boolean }[] = [
    { label: "Residents", value: data.totalResidents, caption: "Total", icon: "users" },
    { label: "Households", value: data.totalHouseholds, caption: "Total", icon: "household" },
    { label: "Health Visits", value: data.totalHealthVisits, caption: "All time", icon: "activity", accent: true },
    { label: "Today's Visits", value: data.todayHealthVisits, caption: "Today", icon: "schedule" },
    { label: "Senior Citizens", value: data.totalSeniorCitizens, caption: "Registered", icon: "care" },
  ];
  const summary = [
    { label: "Today's Visits", value: data.todayHealthVisits, fill: data.todayHealthVisits > 0 ? 100 : 0 },
    { label: "Registered Residents", value: data.totalResidents, fill: data.totalResidents > 0 ? 100 : 0 },
    { label: "Senior Citizens", value: data.totalSeniorCitizens, fill: data.totalResidents > 0 ? Math.min(100, data.totalSeniorCitizens / data.totalResidents * 100) : 0, accent: true },
  ];

  return (
    <main className="dash-page">
      <DashboardPageHeader
        roleLabel="System Administrator"
        description="Monitor and manage Barangay Esperanza Health Center records."
        todayLabel={data.todayLabel}
        showSystemStatus={false}
        showDateLabel
      />

      <section aria-labelledby="overview-heading">
        <h2 id="overview-heading" className="sr-only">Overview</h2>
        <div className="dash-overview">
          {cards.map((card) => (
            <Card className="dash-overview-card" key={card.label}>
              <div className="dash-stat-top"><span className={`dash-stat-icon${card.accent ? " dash-stat-icon--accent" : ""}`}><DashboardIcon name={card.icon} /></span><span className="dash-stat-caption">{card.caption}</span></div>
              <p>{card.value.toLocaleString("en-PH")}</p>
              <h3>{card.label}</h3>
            </Card>
          ))}
        </div>
      </section>

      <AdminDashboardCharts
        chartData={data.visitChartData}
        recentVisitTypes={data.recentHealthVisits.map((visit) => visit.visitType ?? "Health Visit")}
        totalResidents={data.totalResidents}
        totalSeniorCitizens={data.totalSeniorCitizens}
      />

      <section className="dash-panel dash-today-summary" aria-labelledby="today-summary-heading">
          <div className="dash-panel-heading">
            <div>
              <h2 id="today-summary-heading">Today&apos;s Health Center Summary</h2>
              <p>Current activity for {data.todayLabel}</p>
            </div>
            <span className="dash-stat-icon dash-stat-icon--accent"><DashboardIcon name="activity" /></span>
          </div>
          <div className="dash-summary-tiles">
            {summary.map((item) => <div className="dash-summary-tile" key={item.label}>
              <div><span>{item.label}</span><strong className={item.accent ? "dash-summary-accent" : undefined}>{item.value.toLocaleString("en-PH")}</strong></div>
              <div className="dash-summary-track" aria-hidden="true"><span className={item.accent ? "dash-summary-fill dash-summary-fill--accent" : "dash-summary-fill"} style={{ width: `${item.fill}%` }} /></div>
            </div>)}
          </div>
      </section>

      <section className="dash-summary-grid" aria-label="Recent activity">
        <Card className="dash-panel">
          <div className="dash-panel-heading">
            <div>
              <h2>Recent Health Visits</h2>
              <p>Latest recorded patient visits</p>
            </div>
            <Link href="/health-visits">View all</Link>
          </div>
          <div className="dash-record-list">
            {data.recentHealthVisits.length ? (
              data.recentHealthVisits.map((visit) => {
                const parts = visit.visitDate?.match(/^(.*?) (\d{2}:\d{2} [AP]M)$/);
                return (
                <div className="dash-record-row" key={visit.id}>
                  <div className="dash-person">
                    <span className="dash-person-initial" aria-hidden="true">{Array.from(visit.residentName)[0]?.toLocaleUpperCase() ?? "N"}</span>
                    <div className="dash-person-details"><strong>{visit.residentName}</strong><span>{visit.visitType || "Health Visit"}</span></div>
                  </div>
                  <div className="dash-record-date"><time>{parts?.[1] ?? visit.visitDate ?? "—"}</time>{parts?.[2] && <span>{parts[2]}</span>}</div>
                </div>
              ); })
            ) : (
              <p className="dash-empty">No health visits recorded yet.</p>
            )}
          </div>
        </Card>
        <Card className="dash-panel">
        <div className="dash-panel-heading">
          <div>
            <h2>Recently Added Residents</h2>
            <p>Latest registered residents</p>
          </div>
          <Link href="/residents">View all</Link>
        </div>
        <div className="dash-record-list">
          {data.recentResidents.length ? (
            data.recentResidents.map((resident) => {
              const age = resident.birthDate ? ageAt(resident.birthDate, data.today) : null;
              return (
              <div className="dash-record-row" key={resident.id}>
                <div className="dash-person">
                  <span className="dash-person-initial" aria-hidden="true">{Array.from(resident.firstName)[0]?.toLocaleUpperCase() ?? "N"}</span>
                  <div className="dash-person-details"><strong>{resident.fullName}</strong><span>{resident.gender || "Resident"}{age !== null ? ` · ${age} years old` : ""}</span></div>
                </div>
                <div className="dash-record-date"><time>{resident.createdAt ?? "—"}</time><span>Registered</span></div>
              </div>
            ); })
          ) : (
            <p className="dash-empty">No residents found.</p>
          )}
        </div>
        </Card>
      </section>

      <DashboardQuickActions
        description="Frequently used health center functions"
        variant="admin"
        actions={quickActions}
      />

      <footer className="dash-page-footer dash-page-footer--center">
        Barangay Esperanza Health Center <span aria-hidden="true">•</span> Health Records Management System
      </footer>
    </main>
  );
}
