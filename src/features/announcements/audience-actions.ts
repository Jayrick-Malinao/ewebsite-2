"use server";

import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { manilaToday } from "@/lib/dates";
import { audienceError, audienceKey, resolveAudience, type PreviewState } from "./audience";
import { activeAudienceResidents } from "./audience-queries";

export async function previewAudience(_previous: PreviewState, form: FormData): Promise<PreviewState> {
  const session = await getSession();
  if (!session) redirect("/login");
  if (!["System Administrator", "Official", "Health Worker"].includes(session.role)) throw new Error("You are not authorized to preview announcements.");
  const value = (name: string) => { const result = form.get(name); return typeof result === "string" ? result.trim() : ""; };
  const input = { target: value("target_type"), ids: form.getAll("resident_ids").filter((id): id is string => typeof id === "string"), minAge: value("min_age"), maxAge: value("max_age") };
  const key = audienceKey(input);
  const error = audienceError(input);
  if (error) return { error, key };
  const residents = await activeAudienceResidents();
  if (input.target === "specific" && input.ids.some((id) => !residents.some((resident) => Number(resident.id) === Number(id)))) return { error: "One or more selected residents are no longer active. Refresh and select again.", key };
  return { error: "", key, preview: resolveAudience(input, residents, manilaToday()) };
}
