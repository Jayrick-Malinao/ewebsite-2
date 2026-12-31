import { LOW_STOCK_THRESHOLD } from "@/features/medical-inventory/stock";

export type ChartItem = {
  medicine_name: string;
  expiry_date: string;
  quantity: number | string;
  expiry: { days: number; tone: string };
};

const monthFormat = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });

export function buildInventoryCharts(items: ChartItem[], today: string) {
  const units = (item: ChartItem) => Number(item.quantity);
  const sumWhere = (predicate: (item: ChartItem) => boolean) =>
    items.filter(predicate).reduce((sum, item) => sum + units(item), 0);

  const [year, month] = today.slice(0, 7).split("-").map(Number);
  const months = Array.from({ length: 12 }, (_, index) => {
    const date = new Date(Date.UTC(year, month - 1 + index, 1));
    const key = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
    const inMonth = (item: ChartItem) => item.expiry_date.slice(0, 7) === key;
    return {
      key,
      label: monthFormat.format(date),
      warning: sumWhere((item) => inMonth(item) && item.expiry.tone === "warning"),
      valid: sumWhere((item) => inMonth(item) && item.expiry.tone === "valid"),
    };
  });
  const timelineMax = Math.max(1, ...months.map((item) => item.warning + item.valid));

  const byName = new Map<string, number>();
  for (const item of items) {
    byName.set(item.medicine_name, (byName.get(item.medicine_name) ?? 0) + units(item));
  }
  const medicines = [...byName]
    .map(([name, total]) => ({ name, units: total, low: total <= LOW_STOCK_THRESHOLD }))
    .sort((a, b) => Number(b.low) - Number(a.low) || b.units - a.units)
    .slice(0, 8);

  const expired = sumWhere((item) => item.expiry.tone === "expired");
  const warning = sumWhere((item) => item.expiry.tone === "warning");
  const valid = sumWhere((item) => item.expiry.tone === "valid");

  return {
    timeline: { months, max: timelineMax },
    medicines,
    donut: { expired, warning, valid, total: expired + warning + valid },
  };
}

export type InventoryCharts = ReturnType<typeof buildInventoryCharts>;
