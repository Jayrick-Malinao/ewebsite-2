import type { Metadata } from "next";
import ProgramDirectory from "@/components/programs/ProgramDirectory";
import "@/styles/health-visits.css";
export const metadata: Metadata = { title: "Senior Citizens | Barangay Esperanza Health Center" };
export default function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <ProgramDirectory kind="senior-citizens" searchParams={searchParams} />;
}
