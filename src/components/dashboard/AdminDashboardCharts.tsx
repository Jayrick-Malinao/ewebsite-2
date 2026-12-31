"use client";

import { useState } from "react";
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
  type ChartData,
} from "chart.js";
import { Bar, Doughnut, Line } from "react-chartjs-2";
import type { ChartRange, VisitChartData } from "@/features/dashboards/queries";

ChartJS.register(
  ArcElement,
  BarElement,
  CategoryScale,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip
);

type Props = {
  chartData: VisitChartData;
  recentVisitTypes: string[];
  totalResidents: number;
  totalSeniorCitizens: number;
};

const RANGE_OPTIONS: { value: ChartRange; label: string }[] = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
  { value: "year", label: "Year" },
  { value: "all", label: "All" },
];

const commonTooltip = {
  backgroundColor: "#164238",
  titleColor: "#FFFFFF",
  bodyColor: "#FFFFFF",
  cornerRadius: 10,
  padding: 11,
};
const visitColors = ["#168B70", "#E87928", "#526B61", "#9AA9A4", "#BFD6CC"];

export default function AdminDashboardCharts({
  chartData,
  recentVisitTypes,
  totalResidents,
  totalSeniorCitizens,
}: Props) {
  const [range, setRange] = useState<ChartRange>("month");
  const [barChart, setBarChart] = useState(false);
  const period = chartData[range];
  const visitTypeCounts = new Map<string, number>();

  for (const type of recentVisitTypes) {
    const label = type || "Health Visit";
    visitTypeCounts.set(label, (visitTypeCounts.get(label) ?? 0) + 1);
  }

  const visitTypes = [...visitTypeCounts.entries()];
  const visitTypeData: ChartData<"doughnut", number[], string> = {
    labels: visitTypes.length ? visitTypes.map(([label]) => label) : ["No visits yet"],
    datasets: [
      {
        data: visitTypes.length ? visitTypes.map(([, count]) => count) : [1],
        backgroundColor: visitTypes.length
          ? visitColors
          : ["#D9E5DF"],
        borderWidth: 0,
        hoverOffset: 6,
      },
    ],
  };

  const residentProfileData: ChartData<"doughnut", number[], string> = {
    labels: ["Senior Citizens", "Other Residents"],
    datasets: [
      {
        data: [totalSeniorCitizens, Math.max(totalResidents - totalSeniorCitizens, 0)],
        backgroundColor: ["#E87928", "#BFD6CC"],
        borderWidth: 0,
        hoverOffset: 6,
      },
    ],
  };

  const visitLabels = period.points.map((point) => point.label);
  const visitCounts = period.points.map((point) => point.count);
  const lineData: ChartData<"line", number[], string> = {
    labels: visitLabels,
    datasets: [
      {
        label: "Health Visits",
        data: visitCounts,
        borderColor: "#168B70",
        backgroundColor: "rgba(22, 139, 112, 0.10)",
        borderWidth: 2.5,
        tension: 0.4,
        fill: true,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointBackgroundColor: "#F5FAF7",
        pointBorderColor: "#168B70",
        pointBorderWidth: 2,
      },
    ],
  };
  const barData: ChartData<"bar", number[], string> = {
    labels: visitLabels,
    datasets: [
      {
        label: "Health Visits",
        data: visitCounts,
        backgroundColor: "#168B70",
        borderColor: "#168B70",
        borderRadius: 5,
      },
    ],
  };

  const visitOptions = {
    responsive: true,
    maintainAspectRatio: false,
    animation: false as const,
    interaction: { intersect: false, mode: "index" as const },
    plugins: {
      legend: { display: false },
      tooltip: {
        ...commonTooltip,
        displayColors: false,
        callbacks: {
          label: (context: { parsed: { y: number | null } }) =>
          ` Health Visits: ${context.parsed.y ?? 0}`,
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: { precision: 0, color: "#526B61", font: { family: "Arial, Helvetica, sans-serif", size: 12, weight: 400 } },
        title: {
          display: true,
          text: "Visits",
          color: "#526B61",
          font: { family: "Arial, Helvetica, sans-serif", size: 12, weight: 700 },
        },
        grid: { color: "rgba(101, 126, 117, 0.14)", drawBorder: false },
      },
      x: {
        ticks: { color: "#526B61", font: { family: "Arial, Helvetica, sans-serif", size: 12, weight: 400 } },
        title: {
          display: true,
          text: period.axis,
          color: "#526B61",
          font: { family: "Arial, Helvetica, sans-serif", size: 12, weight: 700 },
        },
        grid: { display: false },
      },
    },
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    animation: false as const,
    cutout: "68%",
    plugins: {
      legend: {
        display: false,
      },
      tooltip: commonTooltip,
    },
  };

  return (
    <>
      <section className="dash-panel dash-chart-panel" aria-labelledby="visits-chart-title">
        <div className="dash-panel-heading">
          <div>
            <h2 id="visits-chart-title">{period.title}</h2>
            <p>{period.description}</p>
          </div>
          <div className="dash-chart-controls">
            <button
              type="button"
              className="dash-control-button"
              aria-label={`Graph style: ${barChart ? "bar" : "area"}. Switch to ${barChart ? "area" : "bar"} chart`}
              onClick={() => setBarChart((value) => !value)}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 7h15m0 0-3-3m3 3-3 3M20 17H5m0 0 3-3m-3 3 3 3" /></svg>
            </button>
            <label className="sr-only" htmlFor="health-visit-range">
              Health visit time range
            </label>
            <select
              id="health-visit-range"
              value={range}
              onChange={(event) => setRange(event.target.value as ChartRange)}
            >
              {RANGE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="dash-chart">
          {barChart ? (
            <Bar data={barData} options={visitOptions} role="img" aria-label={`${period.title}: ${period.points.map((point) => `${point.label}: ${point.count}`).join(", ")}`} />
          ) : (
            <Line data={lineData} options={visitOptions} role="img" aria-label={`${period.title}: ${period.points.map((point) => `${point.label}: ${point.count}`).join(", ")}`} />
          )}
        </div>
      </section>

      <div className="dash-chart-grid">
        <section className="dash-panel" aria-labelledby="visit-types-title">
          <div className="dash-panel-heading">
            <div>
              <h2 id="visit-types-title">Recent Visit Types</h2>
              <p>Breakdown of the latest recorded health visits</p>
            </div>
            <span className="dash-stat-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="8" /><path d="M12 4v8h8" /></svg></span>
          </div>
          <div className="dash-doughnut">
            <Doughnut data={visitTypeData} options={doughnutOptions} role="img" aria-label={visitTypes.length ? `Recent visit types: ${visitTypes.map(([label, count]) => `${label}: ${count}`).join(", ")}` : "No visits yet"} />
          </div>
          {visitTypes.length ? <ul className="dash-chart-key">{visitTypes.map(([label, count], index) => <li key={label}><span className="dash-chart-dot" style={{ backgroundColor: visitColors[index % visitColors.length] }} aria-hidden="true" />{label}: <strong>{count}</strong></li>)}</ul> : <p className="dash-empty">No visits yet.</p>}
        </section>

        <section className="dash-panel" aria-labelledby="resident-profile-title">
          <div className="dash-panel-heading">
            <div>
              <h2 id="resident-profile-title">Resident Profile</h2>
              <p>Senior citizens compared with other registered residents</p>
            </div>
            <span className="dash-stat-icon dash-stat-icon--accent" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="7" r="4" /><path d="M5 21a7 7 0 0 1 14 0" /></svg></span>
          </div>
          <div className="dash-doughnut">
            <Doughnut data={residentProfileData} options={doughnutOptions} role="img" aria-label={`Senior citizens: ${totalSeniorCitizens}; other residents: ${Math.max(totalResidents - totalSeniorCitizens, 0)}`} />
          </div>
          <ul className="dash-chart-key"><li><span className="dash-chart-dot" style={{ backgroundColor: "#E87928" }} aria-hidden="true" />Senior Citizens: <strong>{totalSeniorCitizens}</strong></li><li><span className="dash-chart-dot" style={{ backgroundColor: "#BFD6CC" }} aria-hidden="true" />Other Residents: <strong>{Math.max(totalResidents - totalSeniorCitizens, 0)}</strong></li></ul>
        </section>
      </div>
    </>
  );
}
