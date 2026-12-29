import type { Metadata } from "next";
import Link from "next/link";
import DashboardPageHeader from "@/components/dashboard/DashboardPageHeader";
import DashboardQuickActions from "@/components/dashboard/DashboardQuickActions";
import { getHealthWorkerDashboardData } from "@/features/dashboards/queries";

export const metadata: Metadata = {
  title: "Health Worker Dashboard | Barangay Esperanza Health Center",
};

const quickActions = [
  { label: "Record Visit", href: "/health-visits/create", icon: "visit", color: "blue" },
  { label: "Immunization", href: "/immunizations", icon: "vaccine", color: "purple" },
  { label: "Maternal Care", href: "/maternal-care", icon: "care", color: "pink" },
  { label: "Schedule", href: "/schedule", icon: "schedule", color: "orange" },
] as const;

const healthPrograms = [
  { label: "Immunization", href: "/immunizations", description: "Manage immunization records and services." },
  { label: "Maternal Care", href: "/maternal-care", description: "Monitor maternal and prenatal health services." },
  { label: "Child Health", href: "/child-health", description: "Monitor child health and development records." },
  { label: "Senior Citizens", href: "/senior-citizens", description: "Review senior citizen health and assistance records." },
];

export default async function HealthWorkerDashboardPage() {
  const data = await getHealthWorkerDashboardData();
  const cards = [
    { label: "Residents", value: data.totalResidents, detail: "Total" },
    { label: "Households", value: data.totalHouseholds, detail: "Total" },
    { label: "Senior Citizens", value: data.totalSeniorCitizens, detail: "Registered" },
    { label: "Health Services", value: 4, detail: "Total" },
  ];

  return (
    <main className="dash-page">
      <DashboardPageHeader
        roleLabel="Health Worker"
        description="Manage residents, households, health records, and community health services."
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

      <section className="dash-two-column">
        <article className="dash-panel">
          <div className="dash-panel-heading">
            <div>
              <h2>Recently Added Residents</h2>
              <p>Latest residents registered in the health center system</p>
            </div>
            <Link href="/residents">View all</Link>
          </div>
          <div className="dash-record-list">
            {data.recentResidents.length ? (
              data.recentResidents.map((resident) => (
                <div className="dash-record-row" key={resident.id}>
                  <div>
                    <strong>{resident.fullName}</strong>
                    <span>
                      {resident.gender}
                      {resident.birthDate ? ` · ${ageAtManilaToday(resident.birthDate)} years old` : ""}
                    </span>
                  </div>
                  <time>{resident.createdAt || "Recently added"}</time>
                </div>
              ))
            ) : (
              <p className="dash-empty">Registered residents will appear here.</p>
            )}
        </div>
      </article>
      <DashboardQuickActions
        description="Common health worker tasks."
        variant="healthworker"
        actions={quickActions}
      />
      </section>

      <section>
        <div className="dash-section-heading">
          <h2>Health Programs</h2>
          <p>Access the main community health programs.</p>
        </div>
        <div className="dash-program-grid">
          {healthPrograms.map((program) => (
            <Link className="dash-program-card" href={program.href} key={program.href}>
              <h3>{program.label}</h3>
              <p>{program.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <aside className="dash-worker-info">
        <div>
          <h2>Health Center Information</h2>
          <p>
            Health Worker activities are connected to the same Barangay Esperanza
            Health Center database used by the System Administrator and Barangay
            Official.
          </p>
        </div>
        <span>
          <span aria-hidden="true" />
          Shared Database Active
        </span>
      </aside>

      <footer className="dash-page-footer dash-page-footer--split">
        <span>Barangay Esperanza Health Center</span>
        <span>Health Center Records Management System</span>
      </footer>
    </main>
  );
}

function ageAtManilaToday(birthDate: string): number {
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  const [year, month, day] = today.split("-").map(Number);
  const [birthYear, birthMonth, birthDay] = birthDate.split("-").map(Number);
  let age = year - birthYear;
  if (month < birthMonth || (month === birthMonth && day < birthDay)) age -= 1;
  return age;
}
