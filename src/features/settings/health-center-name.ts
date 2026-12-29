import "server-only";

import { getSystemSettings } from "@/features/settings/queries";

export async function getHealthCenterName(): Promise<string> {
  const settings = await getSystemSettings();
  return (settings.health_center_name ?? "").trim();
}
