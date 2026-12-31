import "server-only";

import { getSystemSettings } from "@/features/settings/queries";
import { DATE_FORMATS } from "@/lib/date-format";

export async function getDateFormat(): Promise<string> {
  const settings = await getSystemSettings();
  const value = settings.date_format ?? "";
  return (DATE_FORMATS as readonly string[]).includes(value) ? value : "F d, Y";
}
