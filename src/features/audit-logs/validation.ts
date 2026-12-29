export type AuditFilters = { search: string; action: string; module: string; date_from: string; date_to: string };
export function auditFilterError(filters: AuditFilters): string | null {
  if ([...filters.search].length > 255) return "Search may not exceed 255 characters.";
  if ([...filters.action].length > 100 || [...filters.module].length > 100) return "Action and module filters may not exceed 100 characters.";
  for (const date of [filters.date_from, filters.date_to]) {
    if (!date) continue;
    const parsed = /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(`${date}T00:00:00Z`) : new Date(NaN);
    if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) return "Enter valid filter dates.";
  }
  if (filters.date_from && filters.date_to && filters.date_to < filters.date_from) return "The end date must not be before the start date.";
  return null;
}
