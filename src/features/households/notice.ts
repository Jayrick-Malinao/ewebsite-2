import "server-only";

import { cookies } from "next/headers";

export const HOUSEHOLDS_NOTICE_COOKIE = "households_notice";
const TONES = ["success", "delete", "error", "info"] as const;

export type HouseholdsNoticeTone = (typeof TONES)[number];
export type HouseholdsNotice = { tone: HouseholdsNoticeTone; message: string };

export async function setHouseholdsNotice(notice: HouseholdsNotice): Promise<void> {
  const store = await cookies();
  store.set(HOUSEHOLDS_NOTICE_COOKIE, encodeURIComponent(JSON.stringify(notice)), {
    httpOnly: true,
    sameSite: "lax",
    path: "/households",
    maxAge: 30,
    secure: process.env.NODE_ENV === "production",
  });
}

export async function readHouseholdsNotice(): Promise<HouseholdsNotice | null> {
  try {
    const store = await cookies();
    const raw = store.get(HOUSEHOLDS_NOTICE_COOKIE)?.value;
    if (!raw) return null;
    const parsed = JSON.parse(decodeURIComponent(raw)) as Partial<HouseholdsNotice>;
    if (typeof parsed.message !== "string" || !TONES.includes(parsed.tone as HouseholdsNoticeTone)) return null;
    return { tone: parsed.tone as HouseholdsNoticeTone, message: parsed.message };
  } catch {
    return null;
  }
}

export async function clearHouseholdsNotice(): Promise<void> {
  const store = await cookies();
  store.set(HOUSEHOLDS_NOTICE_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/households",
    maxAge: 0,
    secure: process.env.NODE_ENV === "production",
  });
}
