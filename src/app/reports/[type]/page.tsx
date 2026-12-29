import "@/styles/analytics-icons.css";
import "@/styles/reports.css";
import { notFound, redirect } from "next/navigation";
import NotificationBell from "@/components/notifications/NotificationBell";
import ReportWorkbench from "@/components/reports/ReportWorkbench";
import { PERIODS, getReportRecords, isReportSlug, type ReportSlug } from "@/features/reports/records";
import { getSession } from "@/lib/session";

type SearchParams = Record<string, string | string[] | undefined>;

function firstValue(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

export default async function ReportDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ type: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const session = await getSession();
  if (!session) redirect("/login");

  const { type } = await params;
  if (!isReportSlug(type)) notFound();
  const slug = type as ReportSlug;

  const sp = await searchParams;
  const period = firstValue(sp.period) || "all";
  const from = firstValue(sp.from);
  const to = firstValue(sp.to);
  const data = await getReportRecords(slug, period, from, to);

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
        <ReportWorkbench
          slug={slug}
          title={data.title}
          rangeLabel={data.range.label}
          columns={data.columns}
          rows={data.rows}
          hasDate={data.hasDate}
          period={data.range.period}
          from={from}
          to={to}
          periods={PERIODS}
          backHref="/reports"
        />
      </main>
    </div>
  );
}
