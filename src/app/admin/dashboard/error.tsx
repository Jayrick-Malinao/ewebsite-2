"use client";

import { useEffect } from "react";
import { Alert, Button } from "@/components/ui";

export default function DashboardError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error("Unable to load the administrator dashboard.", error); }, [error]);
  return <main className="dash-page"><Alert tone="error"><h1>Dashboard unavailable</h1><p>The dashboard data could not be loaded. Please try again.</p><Button type="button" onClick={reset}>Try again</Button></Alert></main>;
}
