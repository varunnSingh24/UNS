import "server-only";
import { randomInt } from "node:crypto";
import { after } from "next/server";
import { BOOKING_WINDOW_DAYS, demoRangeFree, MAX_NIGHTS, MIN_NIGHTS } from "./availability";
import type { ConfirmResponse, NotificationStatus, StayDetails } from "./booking-schema";
import { DEMO_MODE } from "./config";
import { addDays, dayNumber, formatLong, nightsBetween } from "./dates";
import { renderConfirmationEmail, sendConfirmationEmail, sendOpsEmail } from "./notify/email";
import type { BookingNotice } from "./notify/types";
import { renderWhatsAppText, sendWhatsAppConfirmation } from "./notify/whatsapp";
import { razorpayEnabled, refundPayment } from "./payments/razorpay";
import { shareImage } from "./photos";
import { quoteStay, type Pricing } from "./pricing";
import { getStore, StayUnavailableError, type Booking } from "./store";
import { getStudio, LOCATIONS } from "./studios";
import { formatINR } from "./utils";

/** Today's date in India, as YYYY-MM-DD. */
export function todayInIndia() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
}

export class BookingError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

/** Validates a stay against house rules and re-prices it server-side. Inventory is checked by the store. */
export function resolveStay(stay: StayDetails, pricing: Pricing) {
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
  if (DEMO_MODE && !demoRangeFree(studio.slug, stay.checkIn, stay.checkOut))
    throw new BookingError("Those dates were just taken. Please choose another stay.", 409);

  return { studio, location: LOCATIONS[studio.location], nights, quote: quoteStay(pricing, studio.slug, stay.checkIn, stay.checkOut) };
}

/** Which payment path checkout uses right now. */
export function paymentMode(): "razorpay" | "mock" | null {
  if (razorpayEnabled) return "razorpay";
  return DEMO_MODE ? "mock" : null;
}

// Unambiguous alphabet: no 0/O, 1/I/L.
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

export function generateBookingReference(checkIn: string) {
  let code = "";
  for (let i = 0; i < 4; i++) code += ALPHABET[randomInt(ALPHABET.length)];
  return `UNS-${checkIn.slice(0, 4)}-${code}`;
}

export function toNotice(b: Booking): BookingNotice {
  const studio = getStudio(b.studioSlug)!;
  const loc = LOCATIONS[studio.location];
  return {
    reference: b.reference!,
    guestName: b.guestName,
    email: b.guestEmail,
    phoneE164: b.guestPhone,
    studioName: studio.name,
    studioCode: studio.code,
    locationName: loc.name,
    address: loc.address,
    mapsUrl: loc.mapsUrl,
    checkIn: b.checkIn,
    checkOut: b.checkOut,
    nights: nightsBetween(b.checkIn, b.checkOut),
    guests: b.guests,
    subtotal: b.subtotal,
    gst: b.gst,
    total: b.total,
    paymentId: b.paymentId ?? "",
    paymentProvider: b.paymentProvider,
    paymentMethod: b.paymentMethod,
    specialRequests: b.specialRequests,
    heroImage: shareImage(studio.images[0].src),
  };
}

const asStatus = (s: string | null): NotificationStatus => (s === "mocked" || s === "failed" ? s : "sent");

function toResponse(b: Booking, email: NotificationStatus, whatsapp: NotificationStatus): ConfirmResponse {
  const n = toNotice(b);
  return {
    reference: n.reference,
    studioName: n.studioName,
    locationName: n.locationName,
    checkIn: b.checkIn,
    checkOut: b.checkOut,
    nights: n.nights,
    guests: b.guests,
    total: b.total,
    paymentId: n.paymentId,
    mapsUrl: n.mapsUrl,
    notifications: {
      email: { status: email },
      whatsapp: { status: whatsapp },
    },
    preview: b.paymentProvider === "mock" ? { emailHtml: renderConfirmationEmail(n), whatsappText: renderWhatsAppText(n) } : undefined,
  };
}

/**
 * Confirms a paid booking and sends confirmations exactly once. Called by the
 * browser after payment and by the Razorpay webhook; whichever arrives first
 * does the work, the other gets the stored result.
 */
export async function finalizeBooking(orderId: string, paymentId: string): Promise<ConfirmResponse> {
  const store = getStore();
  const existing = await store.get(orderId);
  if (!existing) throw new BookingError("We couldn't find that reservation.", 404);

  let result: { booking: Booking; newly: boolean };
  try {
    result = await store.confirm(orderId, { paymentId, reference: () => generateBookingReference(existing.checkIn) });
  } catch (err) {
    if (!(err instanceof StayUnavailableError)) throw err;
    await handlePaidButTaken(existing, paymentId);
    throw new BookingError(
      "Those nights were confirmed for another guest while you were paying. Your payment is being refunded in full, and our concierge will reach out with alternatives.",
      409
    );
  }

  const { booking, newly } = result;
  if (!newly) return toResponse(booking, asStatus(booking.emailStatus), asStatus(booking.whatsappStatus));

  const notice = toNotice(booking);
  const [email, whatsapp] = await Promise.all([sendConfirmationEmail(notice), sendWhatsAppConfirmation(notice)]);
  await store.setNotifications(orderId, email.status, whatsapp.status);

  after(() =>
    sendOpsEmail(`New booking ${notice.reference} · ${notice.studioName}`, [
      `${notice.guestName} · ${notice.email} · +${notice.phoneE164}`,
      `${notice.studioName} (${notice.studioCode}), ${notice.locationName}`,
      `${formatLong(notice.checkIn)} → ${formatLong(notice.checkOut)} · ${notice.nights} nights · ${notice.guests} guests`,
      `Paid ${formatINR(notice.total)} · ${notice.paymentProvider} ${notice.paymentId}`,
      `Requests: ${notice.specialRequests || "none"}`,
      `Guest email: ${email.status}${email.detail ? ` (${email.detail})` : ""} · WhatsApp: ${whatsapp.status}${whatsapp.detail ? ` (${whatsapp.detail})` : ""}`,
    ])
  );

  return { ...toResponse(booking, email.status, whatsapp.status), notifications: { email: { status: email.status, detail: email.detail }, whatsapp: { status: whatsapp.status, detail: whatsapp.detail } } };
}

async function handlePaidButTaken(b: Booking, paymentId: string) {
  let refunded = b.paymentProvider === "mock";
  if (b.paymentProvider === "razorpay") {
    try {
      await refundPayment(paymentId, { order_id: b.orderId, reason: "dates_unavailable" });
      refunded = true;
    } catch (err) {
      console.error("[bookings] automatic refund failed", b.orderId, err);
    }
  }
  if (refunded) await getStore().markRefunded(b.orderId, paymentId);
  after(() =>
    sendOpsEmail(`${refunded ? "Auto-refunded" : "ACTION NEEDED: refund"} · ${b.studioSlug} ${b.checkIn}→${b.checkOut}`, [
      `A payment arrived after the hold lapsed and the nights were taken.`,
      `Guest: ${b.guestName} · ${b.guestEmail} · +${b.guestPhone}`,
      `Order ${b.orderId} · payment ${paymentId} · ${formatINR(b.total)}`,
      refunded ? "Refund issued automatically. Please call the guest with alternatives." : "Automatic refund FAILED. Refund manually in the Razorpay dashboard.",
    ])
  );
}
