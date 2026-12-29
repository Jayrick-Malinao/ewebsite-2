import type { Metadata } from "next";
import ProgramDirectory from "@/components/programs/ProgramDirectory";
import "@/styles/health-visits.css";
export const metadata: Metadata = { title: "Maternal Care | Barangay Esperanza Health Center" };
export default function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <ProgramDirectory kind="maternal-care" searchParams={searchParams} />;
}
