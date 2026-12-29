import "@/styles/analytics-icons.css";
import "@/styles/reports.css";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import NotificationBell from "@/components/notifications/NotificationBell";
import ReportBackButton from "@/components/reports/ReportBackButton";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Reports | Barangay Esperanza Health Center" };

const REPORT_CARDS = [
  ["resident", "Resident Reports", "Registered residents and household details."],
  ["maternal-care", "Maternal Care Reports", "Pregnancy and prenatal care records."],
  ["child-health", "Child Health Reports", "Child health assessments and nutrition."],
  ["immunization", "Immunization Reports", "Vaccination records and schedules."],
  ["health-visit", "Health Visit Reports", "Health visits and consultations."],
  ["inventory", "Inventory Reports", "Medical stock and expiry records."],
  ["event", "Event Reports", "Scheduled health center activities."],
] as const;

function DocIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
      <path d="M14 3v6h6M8 13h8M8 17h8" />
    </svg>
  );
}

export default async function ReportsPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  return (
    <div className="analytics-route">
      <header className="analytics-topbar">
        <div>
          <p>System Administrator</p>
          <h1>Reports</h1>
        </div>
        <div className="analytics-user">
          <NotificationBell />
          <div className="analytics-user-copy">
            <strong>{session.name}</strong>
            <span>System Administrator</span>
          </div>
          <span className="analytics-avatar" aria-hidden="true">{session.name.slice(0, 1).toUpperCase()}</span>
        </div>
      </header>

      <main className="analytics-page">
        <div className="reports-page-head">
          <div>
            <p className="reports-eyebrow">Documentation and record generation</p>
            <h2>Reports</h2>
            <p className="reports-subtitle">Open a report to view, filter, print or export it.</p>
          </div>
          <div className="reports-head-actions">
            <ReportBackButton />
          </div>
        </div>

        <section className="resident-directory-card reports-card">
          <div className="reports-card-head">
            <span className="reports-card-icon"><DocIcon /></span>
            <div>
              <h3>Documentation and Record Generation</h3>
              <p>Choose a report to open</p>
            </div>
            <span className="reports-count-pill">{REPORT_CARDS.length} reports</span>
          </div>

          <div className="reports-list">
            {[...REPORT_CARDS].sort((a, b) => a[1].localeCompare(b[1])).map(([slug, title, description]) => (
              <Link key={slug} className="reports-list-item" href={`/reports/${slug}`}>
                <span className="reports-card-icon"><DocIcon /></span>
                <div>
                  <h4>{title}</h4>
                  <p>{description}</p>
                </div>
                <span className="reports-count-pill">Open →</span>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
