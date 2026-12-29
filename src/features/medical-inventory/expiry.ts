// Status counts down day by day from 30 days before expiry until the expiry date.
export function inventoryExpiry(expiryDate: string, today: string): { days: number; label: string; tone: string } {
  const expiry = Date.parse(`${expiryDate}T00:00:00.000Z`);
  const current = Date.parse(`${today}T00:00:00.000Z`);
  if (!Number.isFinite(expiry) || !Number.isFinite(current)) throw new Error("Invalid inventory date.");
  const days = Math.round((expiry - current) / 86_400_000);
  if (days < 0) return { days, label: "Expired", tone: "expired" };
  if (days === 0) return { days, label: "Expired today", tone: "expired" };
  if (days <= 30) return { days, label: `${days} ${days === 1 ? "day" : "days"} remaining`, tone: "warning" };
  return { days, label: "Valid", tone: "valid" };
}
