import { NextResponse, type NextRequest } from "next/server";
import { ROLE_PREFIX, homeForRole, type Role } from "@/lib/roles";
import { resolveSession } from "@/lib/session-user";

async function readSession(request: NextRequest) {
  const token = request.cookies.get("ewebsite_session")?.value;
  if (!token) return null;
  return resolveSession(token);
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const session = await readSession(request);

  // Logged-in users skip the login page
  if (pathname === "/login" && session) {
    return NextResponse.redirect(new URL(homeForRole(session.role), request.url));
  }

  // Everything else in the matcher requires a session
  if (pathname !== "/login" && !session) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // /dashboard sends each role to its own dashboard (same as Laravel)
  if (pathname === "/dashboard" && session) {
    return NextResponse.redirect(new URL(homeForRole(session.role), request.url));
  }

  // Role guard: /admin, /official, /healthworker
  if (session) {
    for (const [role, prefix] of Object.entries(ROLE_PREFIX)) {
      if (pathname.startsWith(prefix) && session.role !== (role as Role)) {
        return NextResponse.redirect(new URL(homeForRole(session.role), request.url));
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/login",
    "/dashboard",
    "/admin/:path*",
    "/official/:path*",
    "/healthworker/:path*",
  ],
};