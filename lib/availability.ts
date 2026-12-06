import { addDays, dayNumber, eachNight } from "./dates";

// Demo inventory: a deterministic set of booked nights per studio so the
// calendar, the checkout and the API always agree without a database.
// Swap `isNightBooked` for a lookup against your PMS / channel manager.

export const MIN_NIGHTS = 1;
export const MAX_NIGHTS = 30;
export const BOOKING_WINDOW_DAYS = 240;

function hash(input: string) {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Nights are booked in blocks of 3, roughly a quarter of the time. */
export function isNightBooked(slug: string, date: string) {
  const block = Math.floor(dayNumber(date) / 3);
  return hash(`${slug}:${block}`) % 100 < 24;
}

export function isRangeAvailable(slug: string, checkIn: string, checkOut: string) {
  return eachNight(checkIn, checkOut).every((night) => !isNightBooked(slug, night));
}

/** First booked night on/after `from`, used to cap the selectable check-out. */
export function nextBookedNight(slug: string, from: string, horizon = MAX_NIGHTS) {
  for (let i = 0; i <= horizon; i++) {
    const d = addDays(from, i);
    if (isNightBooked(slug, d)) return d;
  }
  return null;
}
