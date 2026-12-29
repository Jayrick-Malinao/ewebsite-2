import { getHealthCenterName } from "@/features/settings/health-center-name";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { getSession } from "@/lib/session";
import "@/styles/analytics.css";

export default async function AnalyticsLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  const centerName = await getHealthCenterName();
  if (!session) redirect("/login");
  if (
    session.role !== "System Administrator" &&
    session.role !== "Official" &&
    session.role !== "Health Worker"
  ) {
    redirect("/login");
  }

  return (
    <DashboardShell role={session.role} name={session.name} centerName={centerName}>
      {children}
    </DashboardShell>
  );
}
