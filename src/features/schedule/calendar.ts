export function validCalendarMonth(value: string): boolean {
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  return year >= 1900 && year <= 9998 && month >= 1 && month <= 12;
}

export function calendarGrid(month: string): { date: string; inMonth: boolean }[] {
  if (!validCalendarMonth(month)) throw new Error("Invalid calendar month.");
  const [year, monthNumber] = month.split("-").map(Number);
  const first = new Date(Date.UTC(year, monthNumber - 1, 1));
  const lastDay = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  const offset = first.getUTCDay();
  const count = Math.ceil((offset + lastDay) / 7) * 7;
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(Date.UTC(year, monthNumber - 1, index - offset + 1));
    const key = date.toISOString().slice(0, 10);
    return { date: key, inMonth: key.startsWith(month) };
  });
}

export function shiftCalendarMonth(month: string, delta: number): string {
  if (!validCalendarMonth(month) || !Number.isInteger(delta)) throw new Error("Invalid calendar month.");
  const [year, monthNumber] = month.split("-").map(Number);
  return new Date(Date.UTC(year, monthNumber - 1 + delta, 1)).toISOString().slice(0, 7);
}
