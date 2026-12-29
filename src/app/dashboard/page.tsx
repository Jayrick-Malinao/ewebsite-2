import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { homeForRole } from "@/lib/roles";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  redirect(homeForRole(session.role));
}