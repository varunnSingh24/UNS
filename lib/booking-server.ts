import "server-only";
import { randomInt } from "node:crypto";
import { BOOKING_WINDOW_DAYS, isRangeAvailable, MAX_NIGHTS, MIN_NIGHTS } from "./availability";
import { addDays, dayNumber, nightsBetween } from "./dates";
import type { StayDetails } from "./booking-schema";
import { quoteStay } from "./pricing";
import { getStudio, LOCATIONS } from "./studios";

/** Today's date in India, as YYYY-MM-DD. */
export function todayInIndia() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
}

export class BookingError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

/** Re-validates a stay against inventory and recomputes the price server-side. */
export function resolveStay(stay: StayDetails) {
  const studio = getStudio(stay.studioSlug);
  if (!studio) throw new BookingError("That residence no longer exists.", 404);

  const today = todayInIndia();
  const nights = nightsBetween(stay.checkIn, stay.checkOut);
  if (dayNumber(stay.checkIn) < dayNumber(today)) throw new BookingError("Check-in can't be in the past.");
  if (dayNumber(stay.checkIn) > dayNumber(addDays(today, BOOKING_WINDOW_DAYS)))
    throw new BookingError("We open bookings eight months ahead. Please choose an earlier date.");
  if (nights < MIN_NIGHTS) throw new BookingError("Check-out must be after check-in.");
  if (nights > MAX_NIGHTS)
    throw new BookingError(`For stays over ${MAX_NIGHTS} nights, our concierge will tailor a monthly rate.`);
  if (stay.guests > studio.maxGuests)
    throw new BookingError(`${studio.name} welcomes up to ${studio.maxGuests} guests.`);
  if (!isRangeAvailable(studio.slug, stay.checkIn, stay.checkOut))
    throw new BookingError("Those dates were just taken. Please choose another stay.", 409);

  return { studio, location: LOCATIONS[studio.location], nights, quote: quoteStay(studio, stay.checkIn, stay.checkOut) };
}

// Unambiguous alphabet: no 0/O, 1/I/L.
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

export function generateBookingReference(checkIn: string) {
  const year = checkIn.slice(0, 4);
  let code = "";
  for (let i = 0; i < 4; i++) code += ALPHABET[randomInt(ALPHABET.length)];
  return `UNS-${year}-${code}`;
}
