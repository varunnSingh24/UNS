import { dayNumber } from "./dates";
import { quoteStay } from "./pricing";
import { SITE } from "./site";
import type { Booking } from "./store/types";
import { getStudio } from "./studios";

/** Check-in moment in India time (2 PM IST on the arrival date), as epoch ms. */
export function checkInInstant(checkIn: string) {
  return dayNumber(checkIn) * 86_400_000 + (14 - 5.5) * 3_600_000;
}

/**
 * The refund owed under the published cancellation policy:
 * more than `cancellationHours` before check-in → everything back;
 * later → the first night (with its GST) is kept; after arrival → nothing.
 */
export function policyRefund(b: Booking, now = Date.now()) {
  const hoursLeft = (checkInInstant(b.checkIn) - now) / 3_600_000;
  if (hoursLeft > SITE.cancellationHours) return { amount: b.total, rule: `More than ${SITE.cancellationHours} hours before check-in: full refund` };
  if (hoursLeft <= 0) return { amount: 0, rule: "After check-in time: no refund under the policy" };

  // Share of the original total that belonged to the first night, so a later rate change can't skew it.
  const studio = getStudio(b.studioSlug);
  const quote = studio ? quoteStay(studio, b.checkIn, b.checkOut) : null;
  const first = quote?.nights[0];
  const firstNight = first && quote.total ? Math.round(((first.rate + first.gst) / quote.total) * b.total) : Math.round(b.total / Math.max(1, quote?.nightCount ?? 1));
  return { amount: Math.max(0, b.total - firstNight), rule: `Within ${SITE.cancellationHours} hours of check-in: first night retained` };
}
