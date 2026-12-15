import { BookingError, paymentMode, resolveStay } from "@/lib/booking-server";
import { orderRequestSchema } from "@/lib/booking-schema";
import { HOLD_MINUTES } from "@/lib/config";
import { loadPricing } from "@/lib/prices";
import { createOrder, razorpayKeyId } from "@/lib/payments/razorpay";
import { rateLimited } from "@/lib/rate-limit";
import { getStore, NotConfiguredError, StayUnavailableError } from "@/lib/store";
import { formatINR } from "@/lib/utils";

const UNAVAILABLE = "Online booking is being set up. Please message our concierge on WhatsApp to reserve.";

/**
 * Step 1 of payment: re-price the stay on the server, hold the nights for a
 * few minutes and open a gateway order for exactly that amount.
 */
export async function POST(request: Request) {
  if (rateLimited(request, "order", 12, 10 * 60_000)) {
    return Response.json({ error: "Too many attempts. Please wait a few minutes and try again." }, { status: 429 });
  }
  const parsed = orderRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message ?? "Please review your details." }, { status: 400 });
  }
  const { stay, guest, releaseOrderId, expectedTotal } = parsed.data;

  const mode = paymentMode();
  if (!mode) {
    console.error("[bookings/order] No payment gateway configured and DEMO_MODE is off.");
    return Response.json({ error: UNAVAILABLE }, { status: 503 });
  }

  try {
    // Today's prices, straight from the database: never a cached or default copy.
    const { studio, quote } = resolveStay(stay, await loadPricing({ strict: true }));
    if (expectedTotal !== undefined && expectedTotal !== quote.total) {
      return Response.json(
        { code: "price_changed", total: quote.total, error: `The total for these nights is now ${formatINR(quote.total)}. Please check it and pay again.` },
        { status: 409 }
      );
    }
    const store = getStore();
    if (releaseOrderId) await store.release(releaseOrderId);

    const order = await createOrder(quote.totalPaise, `${studio.slug}-${stay.checkIn}`.slice(0, 40), {
      studio: studio.slug,
      checkIn: stay.checkIn,
      checkOut: stay.checkOut,
      guests: String(stay.guests),
    });

    await store.createHold({
      orderId: order.id,
      studioSlug: studio.slug,
      checkIn: stay.checkIn,
      checkOut: stay.checkOut,
      guests: stay.guests,
      guestName: guest.fullName,
      guestEmail: guest.email,
      guestPhone: `${guest.countryCode.replace("+", "")}${guest.whatsapp.replace(/^0+/, "")}`,
      specialRequests: guest.specialRequests ?? "",
      subtotal: quote.subtotal,
      gst: quote.gst,
      total: quote.total,
      paymentProvider: mode,
      holdMinutes: HOLD_MINUTES,
    });

    return Response.json({
      mode,
      keyId: razorpayKeyId,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      holdMinutes: HOLD_MINUTES,
      quote,
    });
  } catch (err) {
    if (err instanceof BookingError) return Response.json({ error: err.message }, { status: err.status });
    if (err instanceof StayUnavailableError) return Response.json({ error: err.message }, { status: 409 });
    if (err instanceof NotConfiguredError) {
      console.error("[bookings/order]", err.message);
      return Response.json({ error: UNAVAILABLE }, { status: 503 });
    }
    console.error("[bookings/order]", err);
    return Response.json({ error: "We couldn't start payment. Please try again." }, { status: 502 });
  }
}
