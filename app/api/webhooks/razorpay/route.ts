import { BookingError, finalizeBooking } from "@/lib/booking-server";
import { verifyWebhookSignature } from "@/lib/payments/razorpay";
import { getStore } from "@/lib/store";

type RazorpayEvent = {
  event: string;
  payload: { payment?: { entity: { id: string; order_id: string; status: string } } };
};

/**
 * Razorpay webhook (Dashboard → Settings → Webhooks). Subscribe to
 * `payment.captured` and set RAZORPAY_WEBHOOK_SECRET. Confirms bookings whose
 * browser never came back after payment; safe to receive more than once.
 */
export async function POST(request: Request) {
  const raw = await request.text();
  if (!verifyWebhookSignature(raw, request.headers.get("x-razorpay-signature"))) {
    return Response.json({ error: "Invalid signature" }, { status: 401 });
  }

  const event = JSON.parse(raw) as RazorpayEvent;
  const payment = event.payload.payment?.entity;
  if (event.event !== "payment.captured" || !payment?.order_id) return Response.json({ ok: true, ignored: event.event });

  try {
    const booking = await getStore().get(payment.order_id);
    if (!booking) return Response.json({ ok: true, ignored: "unknown order" }); // not ours (e.g. another integration)
    await finalizeBooking(payment.order_id, payment.id);
    return Response.json({ ok: true });
  } catch (err) {
    // A business outcome (e.g. refunded clash) is final: acknowledge so Razorpay stops retrying.
    if (err instanceof BookingError) return Response.json({ ok: true, outcome: err.message });
    console.error("[webhooks/razorpay]", err);
    return Response.json({ error: "Temporary failure" }, { status: 500 }); // Razorpay will retry
  }
}
