import { getHealthCenterName } from "@/features/settings/health-center-name";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { homeForRole } from "@/lib/roles";
import { getSession } from "@/lib/session";
import "@/styles/design-system.css";
import "@/styles/residents.css";
import "@/styles/households.css";
import "@/styles/users.css";

export default async function UsersLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  const centerName = await getHealthCenterName();
  if (!session) redirect("/login");
  if (session.role !== "System Administrator") redirect(homeForRole(session.role));
  return (
    <DashboardShell role={session.role} name={session.name} centerName={centerName}>
      <div className="pilot-admin users-shell">{children}</div>
    </DashboardShell>
  );
}