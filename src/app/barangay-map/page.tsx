import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { homeForRole } from "@/lib/roles";
import DashboardShell from "@/components/dashboard/DashboardShell";
import BarangayMapEditor from "@/components/map/BarangayMapEditor";
import "@/styles/barangay-map.css";

export const metadata: Metadata = {
  title: "Barangay Map | Barangay Esperanza Health Center",
};

export default async function BarangayMapPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "System Administrator" && session.role !== "Official" && session.role !== "Health Worker") redirect(homeForRole(session.role));

  return (
    <DashboardShell role={session.role} name={session.name}>
      <main className="map-page">
        <div className="map-page-heading">
          <p className="map-page-eyebrow">Barangay Management</p>
          <h1>Barangay Esperanza Map</h1>
          <p>Build and manage the illustrated barangay map, its landmarks, and its houses.</p>
          <p>Place bridges over river tiles and connect roads at both ends. Select a bridge to move, rotate, or change its length.</p>
        </div>
        <BarangayMapEditor />
      </main>
    </DashboardShell>
  );
}
