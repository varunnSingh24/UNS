"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { BOOKING_WINDOW_DAYS } from "../availability";
import { todayInIndia, toNotice } from "../booking-server";
import { addDays, dayNumber, isValidISODate } from "../dates";
import { sendCancellationEmail, sendConfirmationEmail, sendOpsEmail, sendReviewRequestEmail } from "../notify/email";
import { sendWhatsAppConfirmation } from "../notify/whatsapp";
import { razorpayEnabled, refundPayment } from "../payments/razorpay";
import { publicName } from "../review-format";
import { getStore, StayUnavailableError } from "../store";
import { getStudio } from "../studios";
import { formatINR } from "../utils";
import { endSession, passwordMatches, requireAdmin, startSession } from "./auth";

export type ActionState = { ok?: boolean; error?: string; message?: string } | null;

// ── Session ──────────────────────────────────────────────────────────────────

const attempts = new Map<string, number[]>();

export async function login(_: ActionState, form: FormData): Promise<ActionState> {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const now = Date.now();
  const recent = (attempts.get(ip) ?? []).filter((t) => now - t < 15 * 60_000);
  if (recent.length >= 8) return { error: "Too many attempts. Try again in 15 minutes." };
  attempts.set(ip, [...recent, now]);

  if (!passwordMatches(String(form.get("password") ?? ""))) {
    await new Promise((r) => setTimeout(r, 600)); // slow down guessing
    return { error: "That password isn't right." };
  }
  attempts.delete(ip);
  await startSession();
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

// ── Bookings ─────────────────────────────────────────────────────────────────

const cancelSchema = z.object({
  orderId: z.string().min(1),
  refundAmount: z.coerce.number().int().min(0),
  reason: z.string().trim().min(2, "Add a short reason for the record.").max(300),
  notifyGuest: z.literal("on").optional(),
});

export async function cancelBooking(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const parsed = cancelSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { orderId, refundAmount, reason, notifyGuest } = parsed.data;

  const store = getStore();
  const booking = await store.get(orderId);
  if (!booking || booking.status !== "confirmed") return { error: "Only confirmed bookings can be cancelled." };
  if (refundAmount > booking.total) return { error: `The refund can't exceed the amount paid (${formatINR(booking.total)}).` };

  // Money first: if the refund fails, nothing changes and the booking stays confirmed.
  let refundId: string | null = null;
  if (refundAmount > 0) {
    if (booking.paymentProvider === "razorpay") {
      if (!razorpayEnabled || !booking.paymentId) return { error: "Razorpay isn't configured, so the refund can't be issued." };
      try {
        const refund = await refundPayment(
          booking.paymentId,
          { reference: booking.reference ?? "", reason: reason.slice(0, 200) },
          refundAmount === booking.total ? undefined : refundAmount * 100
        );
        refundId = refund.id;
      } catch (err) {
        console.error("[admin] refund failed", err);
        return { error: `Razorpay refused the refund: ${err instanceof Error ? err.message.slice(0, 160) : "unknown error"}. Nothing was changed.` };
      }
    } else {
      refundId = `rfnd_test_${Date.now().toString(36)}`;
    }
  }

  const cancelled = await store.cancel(orderId, { refundAmount, refundId, reason });
  const notice = toNotice(cancelled);
  const emailStatus = notifyGuest ? await sendCancellationEmail(notice, refundAmount) : "skipped";
  await sendOpsEmail(`Cancelled ${notice.reference} · ${notice.studioName}`, [
    `${notice.guestName} · ${notice.email}`,
    `Refund ${formatINR(refundAmount)} of ${formatINR(cancelled.total)}${refundId ? ` (${refundId})` : ""}`,
    `Reason: ${reason}`,
    `Guest email: ${emailStatus}`,
  ]);

  revalidatePath("/admin", "layout");
  return {
    ok: true,
    message:
      refundAmount > 0
        ? `Cancelled. ${formatINR(refundAmount)} refund issued${notifyGuest ? " and the guest has been emailed" : ""}.`
        : `Cancelled with no refund${notifyGuest ? ". The guest has been emailed" : ""}.`,
  };
}

export async function resendConfirmation(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const booking = await getStore().get(String(form.get("orderId") ?? ""));
  if (!booking || booking.status !== "confirmed") return { error: "Only confirmed bookings have a confirmation to resend." };
  const notice = toNotice(booking);
  const [email, whatsapp] = await Promise.all([sendConfirmationEmail(notice), sendWhatsAppConfirmation(notice)]);
  await getStore().setNotifications(booking.orderId, email.status, whatsapp.status);
  revalidatePath("/admin", "layout");
  return { ok: true, message: `Email ${email.status}, WhatsApp ${whatsapp.status}.` };
}

// ── Blocked dates ────────────────────────────────────────────────────────────

const blockSchema = z
  .object({
    studioSlug: z.string().refine((s) => Boolean(getStudio(s)), "Choose a studio."),
    checkIn: z.string().refine(isValidISODate, "Choose a start date."),
    checkOut: z.string().refine(isValidISODate, "Choose an end date."),
    reason: z.string().trim().max(120).default(""),
  })
  .refine((b) => dayNumber(b.checkOut) > dayNumber(b.checkIn), { message: "The end date must be after the start date.", path: ["checkOut"] });

export async function addBlock(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const parsed = blockSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const b = parsed.data;
  const today = todayInIndia();
  if (dayNumber(b.checkOut) <= dayNumber(today)) return { error: "Those dates are already in the past." };
  if (dayNumber(b.checkIn) > dayNumber(addDays(today, BOOKING_WINDOW_DAYS + 365))) return { error: "That's too far ahead." };
  try {
    await getStore().addBlock({ ...b, reason: b.reason || "Blocked" });
  } catch (err) {
    if (err instanceof StayUnavailableError) return { error: "A guest is already booked on some of those nights. Cancel or move that booking first." };
    throw err;
  }
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Dates blocked. They're now unavailable on the website." };
}

export async function deleteBlock(form: FormData) {
  await requireAdmin();
  await getStore().deleteBlock(String(form.get("id") ?? ""));
  revalidatePath("/admin", "layout");
}

// ── Reviews ──────────────────────────────────────────────────────────────────

function refreshReviews() {
  updateTag("reviews"); // public pages pick the change up immediately
  revalidatePath("/admin/reviews");
}

export async function setReviewVisibility(form: FormData) {
  await requireAdmin();
  const status = form.get("status") === "hidden" ? "hidden" : "published";
  await getStore().setReviewStatus(String(form.get("id") ?? ""), status);
  refreshReviews();
}

export async function toggleFeatured(form: FormData) {
  await requireAdmin();
  await getStore().setReviewFeatured(String(form.get("id") ?? ""), form.get("featured") === "true");
  refreshReviews();
}

export async function replyToReview(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const reply = String(form.get("reply") ?? "").trim();
  if (reply.length > 600) return { error: "Keep the reply under 600 characters." };
  await getStore().setReviewReply(String(form.get("id") ?? ""), reply || null);
  refreshReviews();
  return { ok: true, message: reply ? "Reply published." : "Reply removed." };
}

const importSchema = z.object({
  studioSlug: z.string().refine((s) => Boolean(getStudio(s)), "Choose a studio."),
  guestName: z.string().trim().min(1, "Add the guest's name.").max(60),
  city: z.string().trim().max(40).default(""),
  rating: z.coerce.number().int().min(1, "Choose a rating.").max(5),
  title: z.string().trim().max(80).default(""),
  body: z.string().trim().min(10, "Paste the review text.").max(1500),
  stayMonth: z.string().regex(/^\d{4}-\d{2}$/, "Choose the month of the stay."),
  source: z.enum(["airbnb", "google", "booking", "other"]),
  attest: z.literal("on", { error: "Please confirm this is a real review you may publish." }),
});

/** Adds a REAL review that was left elsewhere (Airbnb, Google…). Always labelled with its source, never "verified". */
export async function importReview(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const parsed = importSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const r = parsed.data;
  await getStore().createReview({
    studioSlug: r.studioSlug,
    orderId: null,
    guestName: publicName(r.guestName),
    guestCity: r.city,
    tripType: null,
    rating: r.rating,
    title: r.title,
    body: r.body,
    stayMonth: r.stayMonth,
    source: r.source,
    verified: false,
  });
  refreshReviews();
  return { ok: true, message: "Review added. It's labelled with its source, and shows on the site now." };
}

/** Emails a guest their personal review link, for a stay that has ended. */
export async function requestReview(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const store = getStore();
  const b = await store.get(String(form.get("orderId") ?? ""));
  const studio = b && getStudio(b.studioSlug);
  if (!b || !studio || b.status !== "confirmed" || !b.reviewToken) return { error: "This booking can't be reviewed." };
  if (dayNumber(b.checkOut) >= dayNumber(todayInIndia())) return { error: "The stay hasn't ended yet." };
  const status = await sendReviewRequestEmail({
    guestName: b.guestName, guestEmail: b.guestEmail, studioName: studio.name,
    checkIn: b.checkIn, checkOut: b.checkOut, reviewToken: b.reviewToken, reference: b.reference,
  });
  if (status === "failed") return { error: "The email couldn't be sent. Try the WhatsApp link instead." };
  await store.markReviewRequested(b.orderId);
  revalidatePath("/admin/reviews");
  return { ok: true, message: status === "mocked" ? "Invitation prepared (test mode: no email key set)." : `Invitation emailed to ${b.guestEmail}.` };
}
