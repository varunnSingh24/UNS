import { BookingError, resolveStay } from "@/lib/booking-server";
import { orderRequestSchema } from "@/lib/booking-schema";
import { createOrder, razorpayEnabled, razorpayKeyId } from "@/lib/payments/razorpay";

/** Step 1 of payment: re-price the stay server-side and open a gateway order. */
export async function POST(request: Request) {
  const parsed = orderRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Please review your stay details." }, { status: 400 });
  }

  try {
    const { studio, quote } = resolveStay(parsed.data);
    const order = await createOrder(quote.totalPaise, `${studio.slug}-${parsed.data.checkIn}`.slice(0, 40), {
      studio: studio.slug,
      checkIn: parsed.data.checkIn,
      checkOut: parsed.data.checkOut,
      guests: String(parsed.data.guests),
    });
    return Response.json({
      mode: razorpayEnabled ? "razorpay" : "mock",
      keyId: razorpayKeyId,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      quote,
    });
  } catch (err) {
    if (err instanceof BookingError) return Response.json({ error: err.message }, { status: err.status });
    console.error("[bookings/order]", err);
    return Response.json({ error: "We couldn't start payment. Please try again." }, { status: 502 });
  }
}
