import { NextResponse } from "next/server";
import { getReportRecords, isReportSlug, toCsv } from "@/features/reports/records";
import { getSession } from "@/lib/session";

export async function GET(request: Request, context: { params: Promise<{ type: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { type } = await context.params;
  if (!isReportSlug(type)) return NextResponse.json({ error: "Report not found" }, { status: 404 });

  const url = new URL(request.url);
  const data = await getReportRecords(
    type,
    url.searchParams.get("period") ?? "all",
    url.searchParams.get("from") ?? "",
    url.searchParams.get("to") ?? "",
  );

  return new NextResponse(`\uFEFF${toCsv(data)}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${type}-report.csv"`,
    },
  });
}
