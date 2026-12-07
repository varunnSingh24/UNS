import "server-only";
import { Resend } from "resend";
import { formatLong } from "../dates";
import { SITE, whatsappLink } from "../site";
import { formatINR } from "../utils";
import type { BookingNotice } from "./types";
import type { NotificationStatus } from "../booking-schema";

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function renderConfirmationEmail(b: BookingNotice) {
  const firstName = esc(b.guestName.split(" ")[0]);
  const concierge = whatsappLink(`Hello, this is ${b.guestName} (booking ${b.reference}).`);
  const row = (label: string, value: string) => `
    <tr>
      <td style="padding:10px 0;border-bottom:1px solid #2a2a2c;color:#9b968e;font-size:12px;letter-spacing:.14em;text-transform:uppercase">${label}</td>
      <td style="padding:10px 0;border-bottom:1px solid #2a2a2c;color:#F6F4F0;font-size:15px;text-align:right">${value}</td>
    </tr>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark"><meta name="supported-color-schemes" content="dark">
<title>Your stay is confirmed · ${esc(b.reference)}</title>
</head>
<body style="margin:0;padding:0;background:#0B0B0C;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased">
<div style="display:none;max-height:0;overflow:hidden">${esc(b.studioName)} · ${formatLong(b.checkIn)} to ${formatLong(b.checkOut)}. Reference ${esc(b.reference)}.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0B0B0C">
<tr><td align="center" style="padding:40px 16px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#121213;border:1px solid #232325">
    <tr><td style="padding:28px 40px;border-bottom:1px solid #232325">
      <span style="font-family:Georgia,'Times New Roman',serif;font-size:20px;letter-spacing:.32em;color:#F6F4F0;text-transform:uppercase">Urban Nova</span>
      <span style="font-size:10px;letter-spacing:.4em;color:#C8A97E;text-transform:uppercase;padding-left:8px">Stays</span>
    </td></tr>
    <tr><td><img src="${esc(b.heroImage)}?w=1200&q=70&auto=format&fit=crop&h=600" width="600" alt="${esc(b.studioName)}" style="display:block;width:100%;height:auto;border:0"></td></tr>
    <tr><td style="padding:40px 40px 8px">
      <p style="margin:0 0 12px;font-size:11px;letter-spacing:.32em;color:#C8A97E;text-transform:uppercase">Reservation confirmed</p>
      <h1 style="margin:0 0 16px;font-family:Georgia,'Times New Roman',serif;font-weight:400;font-size:34px;line-height:1.15;color:#F6F4F0">${firstName}, ${esc(b.studioName)} is yours.</h1>
      <p style="margin:0;font-size:15px;line-height:1.7;color:#b9b4ab">Thank you for booking direct. Your residence at ${esc(b.locationName)} is reserved and paid. Your door PIN and arrival notes will reach you on WhatsApp on the morning of check-in.</p>
    </td></tr>
    <tr><td style="padding:28px 40px 0">
      <div style="border:1px solid #C8A97E;padding:18px 20px;text-align:center">
        <p style="margin:0 0 6px;font-size:10px;letter-spacing:.32em;color:#9b968e;text-transform:uppercase">Booking reference</p>
        <p style="margin:0;font-family:'Courier New',monospace;font-size:24px;letter-spacing:.18em;color:#C8A97E">${esc(b.reference)}</p>
      </div>
    </td></tr>
    <tr><td style="padding:28px 40px 0">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
        ${row("Residence", `${esc(b.studioName)} · ${esc(b.studioCode)}`)}
        ${row("Location", esc(b.locationName))}
        ${row("Check-in", `${formatLong(b.checkIn)} · from ${SITE.checkInTime}`)}
        ${row("Check-out", `${formatLong(b.checkOut)} · by ${SITE.checkOutTime}`)}
        ${row("Guests", String(b.guests))}
        ${b.specialRequests ? row("Requests", esc(b.specialRequests)) : ""}
      </table>
    </td></tr>
    <tr><td style="padding:28px 40px 0">
      <a href="${esc(b.mapsUrl)}" style="display:inline-block;background:#C8A97E;color:#0B0B0C;text-decoration:none;font-size:12px;letter-spacing:.2em;text-transform:uppercase;padding:14px 22px">Open in Google Maps</a>
      <a href="${esc(concierge)}" style="display:inline-block;border:1px solid #3a3a3d;color:#F6F4F0;text-decoration:none;font-size:12px;letter-spacing:.2em;text-transform:uppercase;padding:13px 22px;margin-left:8px">${SITE.whatsappReady ? "WhatsApp concierge" : "Email concierge"}</a>
      <p style="margin:14px 0 0;font-size:13px;color:#9b968e">${esc(b.address)}</p>
    </td></tr>
    <tr><td style="padding:36px 40px 0">
      <p style="margin:0 0 8px;font-size:11px;letter-spacing:.32em;color:#C8A97E;text-transform:uppercase">Payment receipt</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
        ${row(`${b.nights} night${b.nights > 1 ? "s" : ""}`, formatINR(b.subtotal))}
        ${row("GST", formatINR(b.gst))}
        <tr>
          <td style="padding:14px 0;color:#F6F4F0;font-size:13px;letter-spacing:.14em;text-transform:uppercase">Total paid</td>
          <td style="padding:14px 0;color:#C8A97E;font-family:Georgia,serif;font-size:24px;text-align:right">${formatINR(b.total)}</td>
        </tr>
      </table>
      <p style="margin:4px 0 0;font-size:12px;color:#6f6b65">Payment ID ${esc(b.paymentId)}${b.paymentProvider === "mock" ? " (test mode)" : " via Razorpay"}. No hidden fees, ever.</p>
    </td></tr>
    <tr><td style="padding:40px;border-top:1px solid #232325;margin-top:36px">
      <p style="margin:0;font-size:13px;line-height:1.7;color:#9b968e">Questions before you arrive? Reply to this email or message your concierge on WhatsApp, any hour.</p>
      <p style="margin:16px 0 0;font-size:11px;letter-spacing:.24em;color:#55524d;text-transform:uppercase">Urban Nova Stays · Pune</p>
    </td></tr>
  </table>
</td></tr>
</table>
</body>
</html>`;
}

export function renderConfirmationText(b: BookingNotice) {
  return [
    `Your stay is confirmed. Reference ${b.reference}.`,
    ``,
    `${b.studioName} (${b.studioCode}), ${b.locationName}`,
    `Check-in: ${formatLong(b.checkIn)} from ${SITE.checkInTime}`,
    `Check-out: ${formatLong(b.checkOut)} by ${SITE.checkOutTime}`,
    `Guests: ${b.guests}`,
    `Total paid: ${formatINR(b.total)} (payment ${b.paymentId})`,
    ``,
    `Directions: ${b.mapsUrl}`,
    `Concierge: ${SITE.conciergeEmail}`,
  ].join("\n");
}

export async function sendConfirmationEmail(b: BookingNotice): Promise<{ status: NotificationStatus; detail?: string; html: string }> {
  const html = renderConfirmationEmail(b);
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.info(`[email:mock] Would send confirmation ${b.reference} to ${b.email}`);
    return { status: "mocked", detail: "RESEND_API_KEY not set", html };
  }
  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: process.env.EMAIL_FROM ?? "Urban Nova Stays <onboarding@resend.dev>",
      to: [b.email],
      replyTo: SITE.conciergeEmail,
      subject: `Confirmed: ${b.studioName}, ${formatLong(b.checkIn)} · ${b.reference}`,
      html,
      text: renderConfirmationText(b),
      tags: [{ name: "type", value: "booking_confirmation" }],
    });
    if (error) throw new Error(error.message);
    return { status: "sent", html };
  } catch (err) {
    console.error("[email] send failed", err);
    return { status: "failed", detail: err instanceof Error ? err.message : "Unknown error", html };
  }
}

/**
 * Internal alert to the operations inbox (BOOKINGS_NOTIFY_EMAIL). Best effort:
 * failures are logged, never surfaced to the guest.
 */
export async function sendOpsEmail(subject: string, lines: string[]) {
  const to = process.env.BOOKINGS_NOTIFY_EMAIL;
  const apiKey = process.env.RESEND_API_KEY;
  if (!to || !apiKey) {
    console.info(`[ops] ${subject}\n  ${lines.join("\n  ")}`);
    return;
  }
  try {
    const { error } = await new Resend(apiKey).emails.send({
      from: process.env.EMAIL_FROM ?? "Urban Nova Stays <onboarding@resend.dev>",
      to: to.split(",").map((s) => s.trim()),
      subject,
      text: lines.join("\n"),
    });
    if (error) throw new Error(error.message);
  } catch (err) {
    console.error("[ops] email failed", subject, err);
  }
}

/** Tells the guest their stay was cancelled and what's being refunded. */
export async function sendCancellationEmail(b: BookingNotice, refundAmount: number): Promise<NotificationStatus> {
  const apiKey = process.env.RESEND_API_KEY;
  const first = esc(b.guestName.split(" ")[0]);
  const refundLine =
    refundAmount > 0
      ? `A refund of <strong style="color:#C8A97E">${formatINR(refundAmount)}</strong> is on its way to your original payment method. Banks usually credit it within 5–7 business days.`
      : `Under our cancellation policy this stay isn't eligible for a refund.`;
  const html = `<!DOCTYPE html><html lang="en"><body style="margin:0;background:#0B0B0C;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:40px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#121213;border:1px solid #232325">
<tr><td style="padding:28px 40px;border-bottom:1px solid #232325"><span style="font-family:Georgia,serif;font-size:20px;letter-spacing:.32em;color:#F6F4F0;text-transform:uppercase">Urban Nova</span></td></tr>
<tr><td style="padding:40px">
<p style="margin:0 0 12px;font-size:11px;letter-spacing:.32em;color:#C8A97E;text-transform:uppercase">Reservation cancelled</p>
<h1 style="margin:0 0 16px;font-family:Georgia,serif;font-weight:400;font-size:30px;color:#F6F4F0">${first}, your stay has been cancelled.</h1>
<p style="margin:0 0 16px;font-size:15px;line-height:1.7;color:#b9b4ab">${esc(b.studioName)}, ${formatLong(b.checkIn)} to ${formatLong(b.checkOut)} · reference <span style="font-family:'Courier New',monospace;color:#C8A97E">${esc(b.reference)}</span>.</p>
<p style="margin:0 0 16px;font-size:15px;line-height:1.7;color:#b9b4ab">${refundLine}</p>
<p style="margin:0;font-size:15px;line-height:1.7;color:#b9b4ab">We'd love to host you another time. Reply to this email or message the concierge whenever you're ready.</p>
</td></tr></table></td></tr></table></body></html>`;
  if (!apiKey) {
    console.info(`[email:mock] Would send cancellation ${b.reference} to ${b.email} (refund ${refundAmount})`);
    return "mocked";
  }
  try {
    const { error } = await new Resend(apiKey).emails.send({
      from: process.env.EMAIL_FROM ?? "Urban Nova Stays <onboarding@resend.dev>",
      to: [b.email],
      replyTo: SITE.conciergeEmail,
      subject: `Cancelled: ${b.studioName}, ${formatLong(b.checkIn)} · ${b.reference}`,
      html,
    });
    if (error) throw new Error(error.message);
    return "sent";
  } catch (err) {
    console.error("[email] cancellation failed", err);
    return "failed";
  }
}

/** Invites a guest to review their stay. Returns the delivery status. */
export async function sendReviewRequestEmail(b: { guestName: string; guestEmail: string; studioName: string; checkIn: string; checkOut: string; reviewToken: string; reference: string | null }): Promise<NotificationStatus> {
  const link = `${SITE.url}/review/${b.reviewToken}`;
  const first = esc(b.guestName.split(" ")[0]);
  const html = `<!DOCTYPE html><html lang="en"><body style="margin:0;background:#0B0B0C;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:40px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#121213;border:1px solid #232325">
<tr><td style="padding:28px 40px;border-bottom:1px solid #232325"><span style="font-family:Georgia,serif;font-size:20px;letter-spacing:.32em;color:#F6F4F0;text-transform:uppercase">Urban Nova</span></td></tr>
<tr><td style="padding:40px">
<p style="margin:0 0 12px;font-size:11px;letter-spacing:.32em;color:#C8A97E;text-transform:uppercase">How was your stay?</p>
<h1 style="margin:0 0 16px;font-family:Georgia,serif;font-weight:400;font-size:30px;line-height:1.2;color:#F6F4F0">${first}, thank you for staying at ${esc(b.studioName)}.</h1>
<p style="margin:0 0 20px;font-size:15px;line-height:1.7;color:#b9b4ab">We hope it felt like home. If you have two minutes, we'd love to hear how it went, the good and anything we could do better. A real person on our team reads every review, and replies.</p>
<p style="margin:28px 0"><a href="${esc(link)}" style="display:inline-block;background:#C8A97E;color:#0B0B0C;text-decoration:none;font-size:12px;letter-spacing:.2em;text-transform:uppercase;padding:15px 26px">Share your stay</a></p>
<p style="margin:0;font-size:13px;line-height:1.7;color:#8a857d">Your review is published with your first name and surname initial, and marked as a verified stay. This private link is only for you${b.reference ? ` (booking ${esc(b.reference)})` : ""}.</p>
</td></tr></table></td></tr></table></body></html>`;
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.info(`[email:mock] Would send review request to ${b.guestEmail}: ${link}`);
    return "mocked";
  }
  try {
    const { error } = await new Resend(apiKey).emails.send({
      from: process.env.EMAIL_FROM ?? "Urban Nova Stays <onboarding@resend.dev>",
      to: [b.guestEmail],
      replyTo: SITE.conciergeEmail,
      subject: `How was ${b.studioName}?`,
      html,
      text: `Hi ${b.guestName.split(" ")[0]}, thank you for staying at ${b.studioName}. We'd love to hear how it went: ${link}`,
    });
    if (error) throw new Error(error.message);
    return "sent";
  } catch (err) {
    console.error("[email] review request failed", err);
    return "failed";
  }
}
