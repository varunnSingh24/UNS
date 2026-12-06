import { BookingError, generateBookingReference, resolveStay } from "@/lib/booking-server";
import { confirmRequestSchema, type ConfirmResponse } from "@/lib/booking-schema";
import { sendConfirmationEmail } from "@/lib/notify/email";
import type { BookingNotice } from "@/lib/notify/types";
import { sendWhatsAppConfirmation } from "@/lib/notify/whatsapp";
import { fetchOrderAmount, razorpayEnabled, verifySignature } from "@/lib/payments/razorpay";

/**
 * Step 2 of payment: verify the payment, mint a booking reference and fire the
 * email + WhatsApp confirmations in parallel. A failed notification never
 * fails the booking: the guest has paid, so we confirm and report status.
 */
export async function POST(request: Request) {
  const parsed = confirmRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json(
      { error: "Some booking details are missing or invalid.", issues: parsed.error.issues.map((i) => i.message) },
      { status: 400 }
    );
  }
  const { stay, guest, payment } = parsed.data;

  try {
    const { studio, location, nights, quote } = resolveStay(stay);

    if (payment.provider === "razorpay") {
      if (!razorpayEnabled) throw new BookingError("Live payments are not configured.", 400);
      if (!payment.signature || !verifySignature(payment.orderId, payment.paymentId, payment.signature)) {
        throw new BookingError("We couldn't verify that payment. You have not been charged twice; please contact the concierge.", 402);
      }
      const order = await fetchOrderAmount(payment.orderId);
      if (order.amount !== quote.totalPaise) throw new BookingError("Payment amount mismatch.", 402);
    } else if (razorpayEnabled) {
      // Never accept mock payments once a real gateway is configured.
      throw new BookingError("Test payments are disabled.", 402);
    }

    // TODO(production): persist the booking (and block the nights) in your DB / PMS here,
    // inside a transaction, before sending notifications.
    const reference = generateBookingReference(stay.checkIn);
    const notice: BookingNotice = {
      reference,
      guestName: guest.fullName,
      email: guest.email,
      phoneE164: `${guest.countryCode.replace("+", "")}${guest.whatsapp.replace(/^0+/, "")}`,
      studioName: studio.name,
      studioCode: studio.code,
      locationName: location.name,
      address: location.address,
      mapsUrl: location.mapsUrl,
      checkIn: stay.checkIn,
      checkOut: stay.checkOut,
      nights,
      guests: stay.guests,
      subtotal: quote.subtotal,
      gst: quote.gst,
      total: quote.total,
      paymentId: payment.paymentId,
      paymentProvider: payment.provider,
      specialRequests: guest.specialRequests ?? "",
      heroImage: studio.images[0].src,
    };

    const [email, whatsapp] = await Promise.all([sendConfirmationEmail(notice), sendWhatsAppConfirmation(notice)]);

    const body: ConfirmResponse = {
      reference,
      studioName: studio.name,
      locationName: location.name,
      checkIn: stay.checkIn,
      checkOut: stay.checkOut,
      nights,
      guests: stay.guests,
      total: quote.total,
      paymentId: payment.paymentId,
      mapsUrl: location.mapsUrl,
      notifications: {
        email: { status: email.status, detail: email.detail },
        whatsapp: { status: whatsapp.status, detail: whatsapp.detail },
      },
      preview: payment.provider === "mock" ? { emailHtml: email.html, whatsappText: whatsapp.text } : undefined,
    };
    return Response.json(body, { status: 201 });
  } catch (err) {
    if (err instanceof BookingError) return Response.json({ error: err.message }, { status: err.status });
    console.error("[bookings/confirm]", err);
    return Response.json({ error: "Something went wrong confirming your stay. Our concierge has been alerted." }, { status: 500 });
  }
}
