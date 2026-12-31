import { getHealthCenterName } from "@/features/settings/health-center-name";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { homeForRole } from "@/lib/roles";
import DashboardShell from "@/components/dashboard/DashboardShell";

export default async function Layout({ children }: { children: ReactNode }) {
  const session = await getSession();
  const centerName = await getHealthCenterName();
  if (!session) redirect("/login");
  if (session.role !== "System Administrator") redirect(homeForRole(session.role));

  return (
    <DashboardShell role="System Administrator" name={session.name} centerName={centerName}>
      {children}
    </DashboardShell>
  );
}
