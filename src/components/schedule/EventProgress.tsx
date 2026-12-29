import Link from "next/link";
import type { EventProgressRow } from "@/features/schedule/progress";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function EventProgress({ rows, year, previousYear, nextYear, month }: {
  rows: EventProgressRow[];
  year: number;
  previousYear: number | null;
  nextYear: number | null;
  month: string;
}) {
  const yearRows = MONTHS.map((_, index) => rows.find((item) => item.year === year && item.month === index + 1));
  const max = Math.max(1, ...yearRows.map((row) => (row ? row.completed + row.upcoming : 0)));
  const completed = yearRows.reduce((sum, row) => sum + (row?.completed ?? 0), 0);
  const upcoming = yearRows.reduce((sum, row) => sum + (row?.upcoming ?? 0), 0);
  const yearHref = (target: number) => `/schedule?month=${month}&progress=${target}`;

  return (
    <section className="schedule-card schedule-progress">
      <div className="schedule-progress-head">
        <span className="households-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></svg>
        </span>
        <div>
          <h3>Event Progress</h3>
          <p>Events count as completed once their date has passed.</p>
        </div>
      </div>

      <div className="schedule-progress-row">
        <div className="schedule-progress-counts">
          <span className="schedule-progress-count is-completed">{completed} completed</span>
          <span className="schedule-progress-count is-upcoming">{upcoming} upcoming</span>
          <span className="schedule-progress-count is-events">{completed + upcoming} {completed + upcoming === 1 ? "event" : "events"}</span>
        </div>

        <div className="schedule-progress-nav">
          {previousYear !== null
            ? <Link href={yearHref(previousYear)} aria-label={`Show ${previousYear}`}>‹</Link>
            : <span className="is-disabled" aria-hidden="true">‹</span>}
          <strong>{year}</strong>
          {nextYear !== null
            ? <Link href={yearHref(nextYear)} aria-label={`Show ${nextYear}`}>›</Link>
            : <span className="is-disabled" aria-hidden="true">›</span>}
        </div>
      </div>

      <div className="schedule-progress-chart">
        {completed + upcoming === 0 ? (
          <p className="schedule-progress-empty">No events in {year}.</p>
        ) : (
          <div className="schedule-progress-bars">
            {MONTHS.map((label, index) => {
              const row = yearRows[index];
              const monthCompleted = row?.completed ?? 0;
              const monthUpcoming = row?.upcoming ?? 0;
              return (
                <div
                  className="schedule-progress-col"
                  key={label}
                  title={`${label} ${year}: ${monthCompleted} completed, ${monthUpcoming} upcoming`}
                >
                  <div className="schedule-progress-stack">
                    <span className="is-upcoming" style={{ height: `${(monthUpcoming / max) * 100}%` }} />
                    <span className="is-completed" style={{ height: `${(monthCompleted / max) * 100}%` }} />
                  </div>
                  <small>{label}</small>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
