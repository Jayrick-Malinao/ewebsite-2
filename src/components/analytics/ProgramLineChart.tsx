import "@/styles/program-chart.css";

type ProgramItem = { label: string; total: number };

const COLORS = ["#168B70", "#E87928", "#B42323", "#0F4C3A", "#5B7FD6"];

function ProgramIcon({ label, color }: { label: string; color: string }) {
  const common = {
    width: 16,
    height: 16,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: color,
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  switch (label) {
    case "Health Records":
      return (
        <svg {...common}>
          <rect x="5" y="4" width="14" height="17" rx="2" />
          <path d="M9 4h6v3H9zM9 12h6M9 16h6" />
        </svg>
      );
    case "Immunizations":
      return (
        <svg {...common}>
          <path d="M18 2l4 4M17 7l-9 9 4 4 9-9-4-4zM8 16l-4 4M5 19l-2 2M11 9l4 4" />
        </svg>
      );
    case "Maternal Care":
      return (
        <svg {...common}>
          <path d="M12 21s-7-4.5-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.5-9 9-9 9z" />
        </svg>
      );
    case "Child Health":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01" />
        </svg>
      );
    case "Senior Citizens":
      return (
        <svg {...common}>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="4" />
        </svg>
      );
  }
}

export default function ProgramLineChart({ programs }: { programs: ProgramItem[] }) {
  const maxValue = Math.max(1, ...programs.map((program) => program.total));
  const total = programs.reduce((sum, program) => sum + program.total, 0);

  return (
    <div className="analytics-card program-line-card">
      <div className="program-bar-list">
        {programs.map((program, index) => {
          const color = COLORS[index % COLORS.length];
          const percent = (program.total / maxValue) * 100;
          return (
            <div className="program-bar-row" key={program.label}>
              <span className="program-bar-name">
                <span className="program-bar-icon">
                  <ProgramIcon label={program.label} color={color} />
                </span>
                {program.label}
              </span>
              <div className="program-bar-track" aria-hidden="true">
                <div className="program-bar-fill" style={{ width: `${percent}%`, background: color }} />
              </div>
              <b className="program-bar-count">{program.total}</b>
            </div>
          );
        })}
      </div>
      <p className="program-line-footer">
        Bars start at 0. Length shows recorded entries (scale up to {maxValue}). Total: <b>{total}</b>
      </p>
    </div>
  );
}
