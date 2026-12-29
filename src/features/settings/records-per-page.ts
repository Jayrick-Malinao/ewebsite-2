import "server-only";

import { getSystemSettings } from "@/features/settings/queries";

const OPTIONS = [10, 20, 30, 50, 100];

export async function getRecordsPerPage(): Promise<number> {
  const settings = await getSystemSettings();
  const value = Number(settings.records_per_page);
  return OPTIONS.includes(value) ? value : 20;
}
