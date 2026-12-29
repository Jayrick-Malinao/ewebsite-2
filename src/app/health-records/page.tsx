import type { Metadata } from "next";
import HealthDirectory from "@/components/health-directory/HealthDirectory";
import "@/styles/health-visits.css";

export const metadata: Metadata = { title: "Health Records | Barangay Esperanza Health Center" };

export default function HealthRecordsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <HealthDirectory kind="records" searchParams={searchParams} />;
}
