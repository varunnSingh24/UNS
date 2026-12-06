// All booking dates are plain calendar days ("YYYY-MM-DD") with no time zone,
// so client and server always agree on which night is which.

const DAY_MS = 86_400_000;

export function toISODate(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function parseISODate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

/** Days since the Unix epoch for a calendar date, independent of time zone. */
export function dayNumber(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / DAY_MS);
}

export function addDays(iso: string, days: number) {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

export function nightsBetween(checkIn: string, checkOut: string) {
  return dayNumber(checkOut) - dayNumber(checkIn);
}

export function eachNight(checkIn: string, checkOut: string) {
  const n = nightsBetween(checkIn, checkOut);
  return Array.from({ length: Math.max(0, n) }, (_, i) => addDays(checkIn, i));
}

/** 0 = Sunday … 6 = Saturday */
export function weekday(iso: string) {
  return new Date(dayNumber(iso) * DAY_MS).getUTCDay();
}

export function isValidISODate(iso: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

const fmtShort = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
const fmtLong = new Intl.DateTimeFormat("en-IN", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function formatShort(iso: string) {
  return fmtShort.format(new Date(dayNumber(iso) * DAY_MS));
}

export function formatLong(iso: string) {
  return fmtLong.format(new Date(dayNumber(iso) * DAY_MS));
}
