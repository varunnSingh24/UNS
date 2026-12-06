import { BookingError, finalizeBooking, paymentMode } from "@/lib/booking-server";
import { confirmRequestSchema } from "@/lib/booking-schema";
import { verifySignature } from "@/lib/payments/razorpay";
import { rateLimited } from "@/lib/rate-limit";
import { getStore } from "@/lib/store";

/**
 * Step 2 of payment, called by the browser: verify the payment signature, then
 * confirm and notify. The Razorpay webhook runs the same finalisation, so a
 * guest who closes the tab mid-redirect is still confirmed.
 */
export async function POST(request: Request) {
  if (rateLimited(request, "confirm", 20, 10 * 60_000)) {
    return Response.json({ error: "Too many attempts. Please wait a moment." }, { status: 429 });
  }
  const parsed = confirmRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid confirmation request." }, { status: 400 });
  const { provider, orderId, paymentId, signature } = parsed.data;

  try {
    const booking = await getStore().get(orderId);
    if (!booking) throw new BookingError("We couldn't find that reservation.", 404);

    if (provider === "razorpay") {
      if (booking.paymentProvider !== "razorpay" || !signature || !verifySignature(orderId, paymentId, signature)) {
        throw new BookingError("We couldn't verify that payment. If you were charged, our concierge will sort it out right away.", 402);
      }
    } else if (paymentMode() !== "mock" || booking.paymentProvider !== "mock") {
      throw new BookingError("Test payments are disabled.", 402);
    }

    const result = await finalizeBooking(orderId, paymentId);
    return Response.json(result, { status: 201 });
  } catch (err) {
    if (err instanceof BookingError) return Response.json({ error: err.message }, { status: err.status });
    console.error("[bookings/confirm]", err);
    return Response.json({ error: "Your payment went through, but confirming took longer than expected. You'll receive your confirmation shortly." }, { status: 500 });
  }
}
