import NotificationBell from "@/components/notifications/NotificationBell";
import { getSession } from "@/lib/session";

export default async function ResidentsHeader({
  name,
  title = "Residents",
  role,
  category,
}: {
  name: string;
  title?: string;
  role?: string;
  category?: string;
}) {
  const session = await getSession();
  const roleLabel = role ?? session?.role ?? "";
  return (
    <header className="resident-topbar">
      <div>
        <p>{category ?? roleLabel}</p>
        <h1>{title}</h1>
      </div>
      <div className="resident-topbar-user">
        <NotificationBell />
        <div className="resident-topbar-user-copy">
          <strong>{name}</strong>
          <span>{roleLabel}</span>
        </div>
        <span className="resident-topbar-avatar" aria-hidden="true">
          {name.slice(0, 1).toUpperCase()}
        </span>
      </div>
    </header>
  );
}
