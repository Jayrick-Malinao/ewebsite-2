import "server-only";
import { redirect } from "next/navigation";
import { homeForRole } from "@/lib/roles";
import { getSession } from "@/lib/session";

export async function requireInventoryAccess() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "System Administrator" && session.role !== "Health Worker") redirect(homeForRole(session.role));
  return session;
}
