"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export type LandingStats = {
  visitYear: number;
  monthlyVisits: { label: string; count: number }[];
  gender: Record<string, number> | null;
  status: Record<string, number> | null;
  residents: number;
  households: number;
  healthEntries: number | null;
  events: number;
  upcomingEvents: number;
  inventory: number;
};

const COLORS = ["#188b70", "#e77b25", "#104e3d", "#88a99a", "#b62f2f"];
const fmt = (n: number) => n.toLocaleString();

function Donut({ counts, total }: { counts: Record<string, number>; total: number }) {
  let offset = 0;
  const segments: string[] = [];
  let colorIndex = 0;
  const legend = Object.entries(counts).map(([label, count]) => {
    const color = count > 0 ? COLORS[colorIndex++] : "#d4e5da";
    if (count > 0) {
      const end = offset + (total > 0 ? (100 * count) / total : 0);
      segments.push(`${COLORS[colorIndex - 1]} ${offset}% ${end}%`);
      offset = end;
    }
    return { label, count, color };
  });
  const background = segments.length ? `conic-gradient(${segments.join(", ")})` : "#e6f0e9";

  return (
    <div className="analytics-donut-layout">
      <div className="analytics-donut" style={{ background }} aria-hidden="true">
        <div className="analytics-donut-center">
          <strong>{fmt(total)}</strong>
          <span>residents</span>
        </div>
      </div>
      <ul className="analytics-legend">
        {legend.map((item) => (
          <li key={item.label} style={{ ["--chart-color" as string]: item.color }}>
            <span>{item.label}</span>
            <span className="analytics-legend-value">
              {fmt(item.count)} ({(total > 0 ? (100 * item.count) / total : 0).toFixed(1)}%)
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function VisitsChart({ points, year }: { points: { label: string; count: number }[]; year: number }) {
  const max = Math.max(2, Math.ceil(Math.max(...points.map((p) => p.count), 0) / 2) * 2);
  const coords = points.map((p, i) => ({
    x: Math.round(((0.5 + i) * 550 / 12) * 100) / 100,
    y: Math.round((140 - (130 * p.count) / max) * 100) / 100,
  }));
  const line = coords.map((c) => `${c.x},${c.y}`).join(" ");

  return (
    <>
      <p>Health visits recorded in {year}.</p>
      <div className="visits-chart">
        <div className="visits-plot">
          <div className="visits-axis" aria-hidden="true">
            <span>{fmt(max)}</span>
            <span>{fmt(max / 2)}</span>
            <span>0</span>
          </div>
          <div>
            <svg viewBox="0 0 550 150" preserveAspectRatio="none" aria-hidden="true">
              <path d="M22.92 10H527.08 M22.92 75H527.08 M22.92 140H527.08" fill="none" stroke="#dcebe1" strokeWidth="1" vectorEffect="non-scaling-stroke" />
              <polygon points={`22.92,140 ${line} 527.08,140`} fill="#dcefe4" />
              <polyline points={line} fill="none" stroke="#188b70" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
              {coords.map((c, i) => (
                <circle key={i} cx={c.x} cy={c.y} r="3.5" fill="#fff" stroke="#188b70" strokeWidth="2" vectorEffect="non-scaling-stroke">
                  <title>{`${points[i].label}: ${fmt(points[i].count)} visits`}</title>
                </circle>
              ))}
            </svg>
            <div className="visits-months" aria-hidden="true">
              {points.map((p) => <span key={p.label}>{p.label}</span>)}
            </div>
          </div>
        </div>
        <ol className="sr-only">
          {points.map((p) => <li key={p.label}>{`${p.label}: ${fmt(p.count)} visits`}</li>)}
        </ol>
      </div>
    </>
  );
}

export default function AnalyticsShowcase({ stats }: { stats: LandingStats }) {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const slides: { key: string; label: string; node: ReactNode }[] = [
    {
      key: "visits",
      label: "Monthly Health Visits",
      node: (<><h3>Monthly Health Visits</h3><VisitsChart points={stats.monthlyVisits} year={stats.visitYear} /></>),
    },
    ...(stats.gender !== null ? [{
      key: "gender",
      label: "Gender distribution",
      node: (<><h3>Gender distribution</h3><p>Resident population grouped by gender.</p><Donut counts={stats.gender} total={stats.residents} /></>),
    }] : []),
    ...(stats.status !== null ? [{
      key: "status",
      label: "Resident status",
      node: (<><h3>Resident status</h3><p>Current resident registration status.</p><Donut counts={stats.status} total={stats.residents} /></>),
    }] : []),
    {
      key: "community",
      label: "Community records",
      node: (
        <>
          <h3>Community records</h3>
          <p>Residents and households recorded in the system.</p>
          <div className="analytics-chart">
            {[["Residents", stats.residents], ["Households", stats.households]].map(([l, c]) => (
              <div key={l as string}>
                <div className="analytics-chart-label"><span>{l}</span><strong>{fmt(c as number)}</strong></div>
                <div className="analytics-bar" aria-hidden="true">
                  <span style={{ width: `${(100 * (c as number)) / Math.max(1, stats.residents, stats.households)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </>
      ),
    },
    {
      key: "health",
      label: "Health and program entries",
      node: (
        <>
          <h3>Health &amp; program entries</h3>
          <p>Combined entries across health records and health programs.</p>
          {stats.healthEntries === null ? (
            <>
              <div className="analytics-stat analytics-stat--private">Not displayed for privacy</div>
              <p>Small totals are withheld.</p>
            </>
          ) : (
            <>
              <div className="analytics-stat">{fmt(stats.healthEntries)}</div>
              <p>Entries, not unique patients; a person may have multiple records.</p>
            </>
          )}
        </>
      ),
    },
    {
      key: "events",
      label: "Schedules and events",
      node: (
        <>
          <h3>Schedules &amp; events</h3>
          <p>Recorded events, including those scheduled from today onward.</p>
          <div className="analytics-chart">
            {[["All events", stats.events], ["Upcoming events", stats.upcomingEvents]].map(([l, c]) => (
              <div key={l as string}>
                <div className="analytics-chart-label"><span>{l}</span><strong>{fmt(c as number)}</strong></div>
                <div className="analytics-bar" aria-hidden="true">
                  <span style={{ width: `${(100 * (c as number)) / Math.max(1, stats.events)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </>
      ),
    },
    {
      key: "inventory",
      label: "Medical inventory",
      node: (
        <>
          <h3>Medical inventory</h3>
          <p>Medicine and supply entries recorded in the inventory.</p>
          <div className="analytics-stat">{fmt(stats.inventory)}</div>
          <p>Inventory entries, not the quantity of individual units.</p>
        </>
      ),
    },
  ];

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduceMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Auto-advance every 2s unless hovered, focused, touched, hidden, or reduced-motion
  useEffect(() => {
    if (reduceMotion || paused) return;
    const id = window.setInterval(() => {
      if (!document.hidden) setCurrent((c) => (c + 1) % slides.length);
    }, 2000);
    return () => window.clearInterval(id);
  }, [reduceMotion, paused, slides.length]);

  const go = (delta: number) => setCurrent((c) => (c + delta + slides.length) % slides.length);

  return (
    <section className="info-section info-section--light">
      <div className="page-container insights-layout">
        <div className="insights-copy">
          <span className="section-kicker">DATA ANALYTICS &amp; REPORTS</span>
          <h2 className="section-title">Turn organized records into useful insights</h2>
          <p>Dashboards and reports bring relevant information together for review and planning by authorized staff.</p>
          <ul className="insights-list">
            <li>Review visual summaries of system data</li>
            <li>Generate reports for health center work</li>
            <li>Support informed community health planning</li>
          </ul>
        </div>

        <div
          ref={ref}
          className="sample-dashboard"
          role="region"
          aria-roledescription="carousel"
          aria-label="Health center overview"
          onPointerEnter={(e) => e.pointerType !== "touch" && setPaused(true)}
          onPointerLeave={(e) => e.pointerType !== "touch" && setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setPaused(false)}
        >
          <div className="sample-header">
            <strong>Health center overview</strong>
            <span className="sample-label">SYSTEM TOTALS</span>
          </div>

          {slides.map((slide, i) => (
            <article key={slide.key} className="analytics-slide" hidden={i !== current} aria-label={slide.label}>
              {slide.node}
            </article>
          ))}

          <div className="analytics-controls">
            <button type="button" onClick={() => go(-1)} aria-label="Previous overview">‹</button>
            <button type="button" onClick={() => go(1)} aria-label="Next overview">›</button>
            <span className="analytics-position">{current + 1} / {slides.length}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
