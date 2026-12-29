import AnalyticsIcon from "@/components/analytics/AnalyticsIcon";
import ProgramLineChart from "@/components/analytics/ProgramLineChart";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import AnalyticsDonut from "@/components/analytics/AnalyticsDonut";
import NotificationBell from "@/components/notifications/NotificationBell";
import { getAnalyticsData, type AnalyticsCount } from "@/features/analytics/queries";
import { getSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Analytics | Barangay Esperanza Health Center",
};

const AGE_COLORS = ["#168B70", "#E87928", "#0F4C3A", "#8AA99C", "#B42323"];
const GENDER_COLORS = ["#168B70", "#E87928", "#0F4C3A"];
const STATUS_COLORS = ["#168B70", "#E87928", "#B42323", "#0F4C3A", "#8AA99C"];

function number(value: number): string {
  return value.toLocaleString("en-PH");
}

function dateLabel(dateKey: string, month: "long" | "short" = "long"): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    month,
    day: "2-digit",
    year: "numeric",
  }).format(new Date(`${dateKey}T00:00:00.000Z`));
}

function monthLabel(month: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    month: "short",
    year: "numeric",
  }).format(new Date(`${month}-01T00:00:00.000Z`));
}

function SectionHeading({
  id,
  title,
  description,
}: {
  id?: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="analytics-section-heading analytics-section-band">
      <h3 id={id}><AnalyticsIcon title={title} />{title}</h3>
      {description && <p>{description}</p>}
    </div>
  );
}

function AnalyticsCardHeading({ title, description }: { title: string; description?: string }) {
  return (
    <div className="analytics-card-heading">
      <h4><AnalyticsIcon title={title} />{title}</h4>
      {description && <p>{description}</p>}
    </div>
  );
}

function SummaryCard({
  label,
  value,
  accent = "green",
}: {
  label: string;
  value: number;
  accent?: "green" | "orange" | "danger";
}) {
  return (
    <article className="analytics-summary-card">
      <div>
        <p>{label}</p>
        <strong className={`is-${accent}`}>{number(value)}</strong>
      </div>
      <span className={`analytics-summary-icon analytics-summary-icon--${accent}`} aria-hidden="true">
        {label === "Male Residents" ? "M" : label === "Female Residents" ? "F" : label.slice(0, 1)}
      </span>
    </article>
  );
}

function CountList({
  items,
  emptyMessage,
}: {
  items: AnalyticsCount[];
  emptyMessage: string;
}) {
  return items.length ? (
    <div className="analytics-count-list">
      {items.map((item) => (
        <div className="analytics-inset-row" key={item.label}>
          <span>{item.label}</span>
          <strong>{number(item.total)}</strong>
        </div>
      ))}
    </div>
  ) : (
    <div className="analytics-empty">{emptyMessage}</div>
  );
}

function BarList({
  items,
  emptyMessage,
  valueLabel,
}: {
  items: AnalyticsCount[];
  emptyMessage: string;
  valueLabel?: (item: AnalyticsCount) => string;
}) {
  const maximum = Math.max(1, ...items.map((item) => item.total));

  return items.length ? (
    <div className="analytics-bar-list">
      {items.map((item) => (
        <div className="analytics-bar-item" key={item.label}>
          <div className="analytics-bar-heading">
            <span>{item.label}</span>
            <strong>{valueLabel ? valueLabel(item) : number(item.total)}</strong>
          </div>
          <div className="analytics-bar-track">
            <span style={{ width: `${(item.total / maximum) * 100}%` }} />
          </div>
        </div>
      ))}
    </div>
  ) : (
    <div className="analytics-empty">{emptyMessage}</div>
  );
}

export default async function AnalyticsPage() {
  const [data, session] = await Promise.all([getAnalyticsData(), getSession()]);
  if (!session) redirect("/login");

  const ageGroups = data.ageGroups;
  const genderSummary = data.genderSummary;
  const residentStatusSummary = data.residentStatusSummary;
  const programs = data.programCoverage;
  const immunizationActivity: AnalyticsCount[] = data.immunizationActivity.map((item) => ({
    label: monthLabel(item.month),
    total: item.total,
  }));
  const pensionPercentage =
    data.totalSeniorCitizens > 0
      ? (data.seniorCitizenPensionCount / data.totalSeniorCitizens) * 100
      : 0;

  return (
    <div className="analytics-route">
      <header className="analytics-topbar">
        <div>
          <p>System Administrator</p>
          <h1>Analytics</h1>
        </div>
        <div className="analytics-user">
          <NotificationBell />
          <div className="analytics-user-copy">
            <strong>{session.name}</strong>
            <span>System Administrator</span>
          </div>
          <span className="analytics-avatar" aria-hidden="true">
            {session.name.slice(0, 1).toUpperCase()}
          </span>
        </div>
      </header>

      <main className="analytics-page">
        <div className="analytics-page-heading">
          <div>
            <p>Data Analytics</p>
            <h2>Health Center Insights</h2>
            <span>
              Analyze population demographics, health programs, medical inventory, and
              community schedules using the latest records in the health center system.
            </span>
          </div>
          <aside className="analytics-date-card">
            <strong>Data Overview</strong>
            <span>{dateLabel(data.today)}</span>
            <small>Based on current system records</small>
          </aside>
        </div>

        <section className="analytics-section" aria-labelledby="population-heading">
          <SectionHeading
            id="population-heading"
            title="Population Overview"
            description="Current demographic indicators from registered residents."
          />
          <div className="analytics-summary-grid">
            <SummaryCard label="Total Residents" value={data.totalResidents} />
            <SummaryCard label="Households" value={data.totalHouseholds} />
            <SummaryCard label="Male Residents" value={data.maleResidents} />
            <SummaryCard label="Female Residents" value={data.femaleResidents} accent="orange" />
          </div>
        </section>

        <section className="analytics-section">
          <SectionHeading
            title="Demographic Analytics"
            description="Distribution of residents by age, gender, and registration status."
          />
          <div className="analytics-grid analytics-grid--three">
            <article className="analytics-card">
              <AnalyticsCardHeading
                title="Age Group Distribution"
                description="Resident population grouped by age."
              />
              <AnalyticsDonut
                ariaLabel="Resident age group distribution pie chart"
                total={data.totalResidents}
                items={ageGroups}
                colors={AGE_COLORS}
              />
            </article>
            <article className="analytics-card">
              <AnalyticsCardHeading
                title="Gender Distribution"
                description="Current resident population by gender."
              />
              <AnalyticsDonut
                ariaLabel="Resident gender distribution pie chart"
                total={data.totalResidents}
                items={genderSummary}
                colors={GENDER_COLORS}
              />
            </article>
            <article className="analytics-card">
              <AnalyticsCardHeading
                title="Resident Status"
                description="Current resident registration status."
              />
              <AnalyticsDonut
                ariaLabel="Resident status pie chart"
                total={data.totalResidents}
                items={residentStatusSummary}
                colors={STATUS_COLORS}
              />
            </article>
          </div>
        </section>

        <section className="analytics-section">
          <SectionHeading
            title="Health Program Analytics"
            description="Records captured across major health-center programs."
          />
          <ProgramLineChart programs={programs} />
        </section>

        <section className="analytics-section">
          <SectionHeading title="Immunization" />
          <div className="analytics-grid analytics-grid--two">
            <article className="analytics-card">
              <AnalyticsCardHeading
                title="Immunization by Vaccine"
                description="Number of immunization records for each vaccine."
              />
              <BarList
                items={data.immunizationByVaccine}
                emptyMessage="No immunization records available."
              />
            </article>
            <article className="analytics-card">
              <AnalyticsCardHeading
                title="Immunization Activity"
                description="Immunization records grouped by month."
              />
              <BarList
                items={immunizationActivity}
                emptyMessage="No immunization trend data available."
              />
            </article>
          </div>
        </section>

        <section className="analytics-section">
          <SectionHeading
            title="Maternal and Child Health"
            description="Program indicators for maternal care and child health monitoring."
          />
          <div className="analytics-grid analytics-grid--two">
            <article className="analytics-card">
              <AnalyticsCardHeading
                title="Maternal Care Status"
                description="Records grouped according to pregnancy status."
              />
              <CountList
                items={data.maternalCareByStatus}
                emptyMessage="No maternal care records available."
              />
            </article>
            <article className="analytics-card">
              <AnalyticsCardHeading
                title="Child Nutritional Status"
                description="Child health records grouped by nutritional status."
              />
              <CountList
                items={data.childHealthByNutrition}
                emptyMessage="No child health records available."
              />
            </article>
          </div>
        </section>

        <section className="analytics-section">
          <SectionHeading
            title="Senior Citizen Analytics"
            description="Overview of senior citizen living arrangements and benefits."
          />
          <div className="analytics-grid analytics-grid--two">
            <article className="analytics-card">
              <AnalyticsCardHeading title="Living Arrangement" />
              <CountList
                items={data.seniorCitizenByLivingArrangement}
                emptyMessage="No senior citizen data available."
              />
            </article>
            <article className="analytics-senior-card">
              <div className="analytics-senior-head"><AnalyticsIcon title="Social Pension Beneficiaries" /><p>Social Pension Beneficiaries</p></div>
              <strong>{number(data.seniorCitizenPensionCount)}</strong>
              <span>Registered senior citizens receiving social pension.</span>
              <div>
                <b>{pensionPercentage.toFixed(1)}%</b> of registered senior citizens
              </div>
            </article>
          </div>
        </section>

        <section className="analytics-section">
          <SectionHeading
            title="Medical Inventory Analytics"
            description="Current inventory levels and expiry indicators."
          />
          <div className="analytics-inventory-grid">
            <SummaryCard label="Inventory Items" value={data.inventory.totalItems} />
            <SummaryCard label="Total Quantity" value={data.inventory.totalQuantity} />
            <SummaryCard label="Expired" value={data.inventory.expired} accent="danger" />
            <SummaryCard label="Expiring Within 30 Days" value={data.inventory.expiringSoon} accent="orange" />
          </div>
          <article className="analytics-low-stock">
            <div>
              <strong>Low Stock Items</strong>
              <span>Inventory records with quantity of 10 or below.</span>
            </div>
            <b>{number(data.inventory.lowStock)} {data.inventory.lowStock === 1 ? "item" : "items"}</b>
          </article>
        </section>

        <section className="analytics-section">
          <SectionHeading
            title="Schedule Analytics"
            description="Community health-center events and upcoming activities."
          />
          <div className="analytics-grid analytics-grid--two">
            <article className="analytics-card">
              <AnalyticsCardHeading
                title="Events by Type"
                description="Distribution of scheduled health-center activities."
              />
              <CountList
                items={data.eventsByType}
                emptyMessage="No schedule records available."
              />
            </article>
            <article className="analytics-card">
              <div className="analytics-card-heading analytics-card-heading--split">
                <div>
                  <h4><AnalyticsIcon title="Upcoming Events" />Upcoming Events</h4>
                  <p>Next scheduled activities.</p>
                </div>
                <span className="analytics-total-badge">{number(data.totalEvents)} total</span>
              </div>
              {data.upcomingEvents.length ? (
                <div className="analytics-event-list">
                  {data.upcomingEvents.map((event) => (
                    <div className="analytics-event" key={event.id}>
                      <span className="analytics-event-day">
                        {event.eventDate.slice(8, 10)}
                      </span>
                      <div>
                        <strong>{event.title}</strong>
                        <span>
                          {dateLabel(event.eventDate)}
                          {event.startTime ? ` · ${event.startTime}` : ""}
                        </span>
                        {event.location && <small>{event.location}</small>}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="analytics-empty">No upcoming events.</div>
              )}
            </article>
          </div>
        </section>

        <footer className="analytics-footer">
          <div>
            <strong>Data-driven health center management</strong>
            <p>
              Analytics are generated from the current records maintained in the Barangay
              Esperanza Health Center system.
            </p>
          </div>
          <span>Live system data</span>
        </footer>
              
      </main>
    </div>
  );
}
