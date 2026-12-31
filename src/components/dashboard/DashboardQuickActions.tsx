import Link from "next/link";
import { ICON_PATHS, type IconName } from "@/lib/dashboard-nav";

type Action = {
  label: string;
  href: string;
  icon: IconName;
  color?: "blue" | "orange" | "pink" | "purple";
};

type Props = {
  description: string;
  variant: "admin" | "official" | "healthworker";
  actions: readonly Action[];
};

export default function DashboardQuickActions({
  description,
  variant,
  actions,
}: Props) {
  return (
    <section
      className={`dash-panel dash-quick-actions-panel dash-quick-actions-panel--${variant}`}
      aria-labelledby="quick-actions-heading"
    >
      <div className="dash-panel-heading">
        <div>
          <h2 id="quick-actions-heading">Quick Actions</h2>
          <p>{description}</p>
        </div>
      </div>
      <div className={`dash-quick-grid dash-quick-grid--${variant}`}>
        {actions.map((action) => (
          <Link className="dash-quick-action" href={action.href} key={action.href}>
            <span
              className={`dash-quick-icon${action.color ? ` dash-quick-icon--${action.color}` : ""}`}
              aria-hidden="true"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                {ICON_PATHS[action.icon].map((path) => (
                  <path key={path} d={path} />
                ))}
              </svg>
            </span>
            <span className="dash-quick-label">{action.label}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
