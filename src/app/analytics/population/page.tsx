import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import AnalyticsDonut from "@/components/analytics/AnalyticsDonut";
import NotificationBell from "@/components/notifications/NotificationBell";
import { getPopulationAnalytics } from "@/features/analytics/population";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Population Analytics | Barangay Esperanza Health Center" };

const fmt = (value: number) => value.toLocaleString("en-PH");

export default async function PopulationAnalyticsPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const data = await getPopulationAnalytics();
  const pct = (value: number) => (data.total ? `${((value / data.total) * 100).toFixed(1)}%` : "0%");
  const colors = ["#168B70", "#E87928", "#0F4C3A", "#8AA99C", "#B42323"];

  return (
    <div className="analytics-route">
      <header className="analytics-topbar">
        <div><p>System Administrator</p><h1>Population Analytics</h1></div>
        <div className="analytics-user">
          <NotificationBell />
          <div className="analytics-user-copy"><strong>{session.name}</strong><span>System Administrator</span></div>
          <span className="analytics-avatar" aria-hidden="true">{session.name.slice(0, 1).toUpperCase()}</span>
        </div>
      </header>
      <main className="analytics-page">
        <div className="analytics-page-heading"><div>
          <p>Analytics</p><h2>Population Analytics</h2>
          <span>Resident gender, registration status and age groups from the registered population.</span>
        </div></div>
        <section className="analytics-summary-grid" aria-label="Population summary">
          <article className="analytics-summary-card"><div><p>Residents</p><strong>{fmt(data.total)}</strong><span>Registered residents</span></div></article>
          <article className="analytics-summary-card"><div><p>Households</p><strong>{fmt(data.households)}</strong><span>Registered households</span></div></article>
          <article className="analytics-summary-card"><div><p>Male</p><strong>{fmt(data.male)}</strong><span>{pct(data.male)} of residents</span></div></article>
          <article className="analytics-summary-card"><div><p>Female</p><strong>{fmt(data.female)}</strong><span>{pct(data.female)} of residents</span></div></article>
        </section>
        <section className="analytics-section">
          <div className="analytics-grid analytics-grid--two">
            <article className="analytics-card">
              <div className="analytics-card-heading"><h4>Gender Distribution</h4><p>Registered residents by gender</p></div>
              <AnalyticsDonut ariaLabel="Gender distribution" total={data.total} items={data.genders} colors={colors} />
            </article>
            <article className="analytics-card">
              <div className="analytics-card-heading"><h4>Registration Status</h4><p>Residents by registration status</p></div>
              <AnalyticsDonut ariaLabel="Registration status" total={data.total} items={data.statuses} colors={colors} />
            </article>
          </div>
        </section>
        <section className="analytics-section">
          <div className="analytics-section-heading"><h3>Age Groups</h3><p>Residents by age, calculated from birth date.</p></div>
          <article className="analytics-card">
            <div className="analytics-count-list">
              {data.ages.map((group) => (
                <div className="analytics-inset-row" key={group.label}>
                  <span><strong>{group.label}</strong><br />{pct(group.total)} of residents</span>
                  <strong>{fmt(group.total)}</strong>
                </div>
              ))}
            </div>
          </article>
        </section>
        <p><Link href="/analytics">← Back to analytics</Link></p>
      </main>
    </div>
  );
}
