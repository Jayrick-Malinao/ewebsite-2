import "server-only";
import { redirect } from "next/navigation";
import { homeForRole } from "@/lib/roles";
import { getSession } from "@/lib/session";

export async function requireHealthDirectoryAccess() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (!["System Administrator", "Official", "Health Worker"].includes(session.role)) redirect(homeForRole(session.role));
  return session;
}
