import { redirect } from "next/navigation";
import NotificationBell from "@/components/notifications/NotificationBell";
import { getSession } from "@/lib/session";

type Props = {
  roleLabel: string;
  description: string;
  todayLabel: string;
  showSystemStatus?: boolean;
  showDateLabel?: boolean;
};

export default async function DashboardPageHeader({
  roleLabel,
  description,
  todayLabel,
  showSystemStatus = true,
  showDateLabel = false,
}: Props) {
  const session = await getSession();
  if (!session) redirect("/login");

  return (
    <header className="dash-page-header">
      <div>
        <p>{roleLabel}</p>
        <h1>Welcome back, {session.name}</h1>
        <span>{description}</span>
      </div>
      <div className="dash-page-header-tools">
        <NotificationBell />
        {showDateLabel ? <div className="dash-date-card"><span>Today</span><time>{todayLabel}</time></div> : <time>{todayLabel}</time>}
        {showSystemStatus && <span className="dash-system-status">
          <span aria-hidden="true" />
          System Online
        </span>}
      </div>
    </header>
  );
}
