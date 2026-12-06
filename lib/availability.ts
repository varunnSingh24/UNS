import { addDays, dayNumber, eachNight } from "./dates";

export const MIN_NIGHTS = 1;
export const MAX_NIGHTS = 30;
export const BOOKING_WINDOW_DAYS = 240;

/** Occupied stays per studio, as [checkIn, checkOut) date pairs. */
export type Occupancy = Record<string, [string, string][]>;

export function isNightOccupied(occ: Occupancy | null, slug: string, date: string) {
  const ranges = occ?.[slug];
  if (!ranges) return false;
  const n = dayNumber(date);
  return ranges.some(([a, b]) => n >= dayNumber(a) && n < dayNumber(b));
}

export function isRangeFree(occ: Occupancy | null, slug: string, checkIn: string, checkOut: string) {
  const a = dayNumber(checkIn);
  const b = dayNumber(checkOut);
  return !(occ?.[slug] ?? []).some(([x, y]) => dayNumber(x) < b && dayNumber(y) > a);
}

/** First occupied night on/after `from`, used to cap the selectable check-out. */
export function nextOccupiedNight(occ: Occupancy | null, slug: string, from: string, horizon = MAX_NIGHTS) {
  for (let i = 0; i <= horizon; i++) {
    const d = addDays(from, i);
    if (isNightOccupied(occ, slug, d)) return d;
  }
  return null;
}

// ── Demo inventory ────────────────────────────────────────────────────────────
// In demo mode a deterministic set of nights is "booked" so the calendar looks
// lived-in. Never used in production (see lib/config.ts).

function hash(input: string) {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function isDemoNightBooked(slug: string, date: string) {
  return hash(`${slug}:${Math.floor(dayNumber(date) / 3)}`) % 100 < 24;
}

export function demoRangeFree(slug: string, checkIn: string, checkOut: string) {
  return eachNight(checkIn, checkOut).every((n) => !isDemoNightBooked(slug, n));
}

/** Demo nights for one studio between two dates, merged into [in, out) ranges. */
export function demoRanges(slug: string, from: string, to: string) {
  const out: [string, string][] = [];
  let start: string | null = null;
  for (let d = from; dayNumber(d) < dayNumber(to); d = addDays(d, 1)) {
    const booked = isDemoNightBooked(slug, d);
    if (booked && !start) start = d;
    if (!booked && start) {
      out.push([start, d]);
      start = null;
    }
  }
  if (start) out.push([start, to]);
  return out;
}
