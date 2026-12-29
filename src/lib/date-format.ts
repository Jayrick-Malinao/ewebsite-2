export const DATE_FORMATS = ["F d, Y", "M d, Y", "Y-m-d", "m/d/Y", "d/m/Y"] as const;

const MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Formats a stored date ("2026-12-22" or "2026-12-22 08:29:00") using the saved Date Format.
// Stored values are already Manila local time, so no time-zone conversion is needed.
export function formatDateValue(value: string | null | undefined, format: string, withTime = false): string {
  if (!value) return "—";
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/);
  if (!match) return value;
  const [, year, month, day, hh, mm] = match;
  const monthIndex = Number(month) - 1;
  let datePart: string;
  switch (format) {
    case "F d, Y":
      datePart = `${MONTHS_LONG[monthIndex]} ${day}, ${year}`;
      break;
    case "M d, Y":
      datePart = `${MONTHS_SHORT[monthIndex]} ${day}, ${year}`;
      break;
    case "m/d/Y":
      datePart = `${month}/${day}/${year}`;
      break;
    case "d/m/Y":
      datePart = `${day}/${month}/${year}`;
      break;
    default:
      datePart = `${year}-${month}-${day}`;
  }
  if (!withTime || hh === undefined) return datePart;
  const hour = Number(hh);
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  const suffix = hour >= 12 ? "PM" : "AM";
  return `${datePart}, ${String(hour12).padStart(2, "0")}:${mm} ${suffix}`;
}
