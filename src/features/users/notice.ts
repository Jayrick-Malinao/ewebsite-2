import "server-only";
import { cookies } from "next/headers";

export const USERS_NOTICE_COOKIE = "users_notice";

export type UsersNoticeTone = "success" | "delete" | "error" | "info";
export type UsersNotice = { tone: UsersNoticeTone; message: string };

const TONES: readonly UsersNoticeTone[] = ["success", "delete", "error", "info"];

export async function setUsersNotice(notice: UsersNotice): Promise<void> {
  const store = await cookies();
  store.set(USERS_NOTICE_COOKIE, encodeURIComponent(JSON.stringify(notice)), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/users",
    maxAge: 30,
  });
}

export async function readUsersNotice(): Promise<UsersNotice | null> {
  const store = await cookies();
  const raw = store.get(USERS_NOTICE_COOKIE)?.value;
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(decodeURIComponent(raw));
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "tone" in parsed &&
      "message" in parsed &&
      typeof parsed.tone === "string" &&
      typeof parsed.message === "string" &&
      TONES.includes(parsed.tone as UsersNoticeTone)
    ) {
      return { tone: parsed.tone as UsersNoticeTone, message: parsed.message };
    }
  } catch {
    // A malformed cookie is ignored.
  }
  return null;
}

export async function clearUsersNotice(): Promise<void> {
  const store = await cookies();
  store.set(USERS_NOTICE_COOKIE, "", { path: "/users", maxAge: 0 });
}