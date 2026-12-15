import "server-only";
import { formatLong, formatShort } from "../dates";
import { SITE, formatPhoneForDisplay } from "../site";
import { formatINR } from "../utils";
import { paymentWords } from "./payment";
import type { BookingNotice } from "./types";
import type { NotificationStatus } from "../booking-schema";

const GRAPH_VERSION = process.env.WHATSAPP_GRAPH_VERSION ?? "v24.0";

export function renderWhatsAppText(b: BookingNotice) {
  return [
    `*Urban Nova Stays · Booking confirmed*`,
    ``,
    `Hello ${b.guestName.split(" ")[0]}, your residence is reserved.`,
    ``,
    `*Ref:* ${b.reference}`,
    `*Studio:* ${b.studioName} (${b.studioCode})`,
    `*Where:* ${b.locationName}`,
    `*Check-in:* ${formatLong(b.checkIn)}, from ${SITE.checkInTime}`,
    `*Check-out:* ${formatLong(b.checkOut)}, by ${SITE.checkOutTime}`,
    `*Guests:* ${b.guests}`,
    `*${paymentWords(b).totalLabel}:* ${formatINR(b.total)}`,
    ``,
    `*Arrival*`,
    `• Your smart-lock PIN arrives here at 10 AM on ${formatShort(b.checkIn)}.`,
    `• Parking is reserved under your booking reference.`,
    `• Directions: ${b.mapsUrl}`,
    ``,
    SITE.whatsappReady ? `Your concierge is on this number, any hour: ${formatPhoneForDisplay(SITE.conciergeWhatsApp)}` : "Reply to this message any time to reach your concierge.",
  ].join("\n");
}

/**
 * Sends the confirmation through the WhatsApp Business Cloud API.
 *
 * Business-initiated messages to a guest who hasn't messaged you in the last
 * 24 hours must use a pre-approved template. Set WHATSAPP_TEMPLATE_NAME to an
 * approved "utility" template whose body has these 6 variables in order:
 *   {{1}} first name, {{2}} reference, {{3}} studio, {{4}} check-in,
 *   {{5}} check-out, {{6}} total paid
 * Without a template the API falls back to a free-form text message, which
 * only delivers inside an open 24-hour window (fine for test numbers).
 */
export async function sendWhatsAppConfirmation(b: BookingNotice): Promise<{ status: NotificationStatus; detail?: string; text: string }> {
  const text = renderWhatsAppText(b);
  const token = process.env.WHATSAPP_API_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!token || !phoneNumberId) {
    console.info(`[whatsapp:mock] Would message +${b.phoneE164} for ${b.reference}`);
    return { status: "mocked", detail: "WHATSAPP_API_TOKEN / WHATSAPP_PHONE_NUMBER_ID not set", text };
  }

  const template = process.env.WHATSAPP_TEMPLATE_NAME;
  const payload = template
    ? {
        messaging_product: "whatsapp",
        to: b.phoneE164,
        type: "template",
        template: {
          name: template,
          language: { code: process.env.WHATSAPP_TEMPLATE_LANG ?? "en" },
          components: [
            {
              type: "body",
              parameters: [
                b.guestName.split(" ")[0],
                b.reference,
                `${b.studioName}, ${b.locationName}`,
                formatLong(b.checkIn),
                formatLong(b.checkOut),
                formatINR(b.total),
              ].map((t) => ({ type: "text", text: t })),
            },
          ],
        },
      }
    : { messaging_product: "whatsapp", to: b.phoneE164, type: "text", text: { preview_url: true, body: text } };

  try {
    const res = await fetch(`https://graph.facebook.com/${GRAPH_VERSION}/${phoneNumberId}/messages`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Graph API ${res.status}: ${await res.text()}`);
    return { status: "sent", text };
  } catch (err) {
    console.error("[whatsapp] send failed", err);
    return { status: "failed", detail: err instanceof Error ? err.message : "Unknown error", text };
  }
}
