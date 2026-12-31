export type Role = "System Administrator" | "Official" | "Health Worker";

export const ROLE_HOME: Record<Role, string> = {
  "System Administrator": "/admin/dashboard",
  Official: "/official/dashboard",
  "Health Worker": "/healthworker/dashboard",
};

export const ROLE_PREFIX: Record<Role, string> = {
  "System Administrator": "/admin",
  Official: "/official",
  "Health Worker": "/healthworker",
};

export function homeForRole(role: string | undefined | null): string {
  if (role && role in ROLE_HOME) return ROLE_HOME[role as Role];
  return "/login";
}