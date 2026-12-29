import { SignJWT } from "jose";
import { cookies } from "next/headers";
import { resolveSession } from "@/lib/session-user";

export const SESSION_COOKIE = "ewebsite_session";
const secret = new TextEncoder().encode(process.env.SESSION_SECRET);

export type SessionPayload = {
  userId: number;
  name: string;
  email: string;
  role: string;
};

const TWO_HOURS = 60 * 60 * 2;
const THIRTY_DAYS = 60 * 60 * 24 * 30;

// remember = true  -> persistent cookie for 30 days ("Remember me")
// remember = false -> browser-session cookie that also expires after 2 hours
export async function createSession(payload: SessionPayload, remember = false) {
  const lifetime = remember ? THIRTY_DAYS : TWO_HOURS;

  const token = await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${lifetime}s`)
    .sign(secret);

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    ...(remember ? { maxAge: lifetime } : {}),
  });
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return resolveSession(token);
}

export async function deleteSession() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}