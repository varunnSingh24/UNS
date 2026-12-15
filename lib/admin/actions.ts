"use server";

import { randomBytes } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { BOOKING_WINDOW_DAYS } from "../availability";
import { generateBookingReference, todayInIndia, toNotice } from "../booking-server";
import { addDays, dayNumber, isValidISODate } from "../dates";
import { sendCancellationEmail, sendConfirmationEmail, sendOpsEmail, sendReviewRequestEmail } from "../notify/email";
import { PAYMENT_METHODS } from "../notify/payment";
import { sendWhatsAppConfirmation } from "../notify/whatsapp";
import { razorpayEnabled, refundPayment } from "../payments/razorpay";
import { loadPricing } from "../prices";
import { quoteStay, type RateCard } from "../pricing";
import { publicName } from "../review-format";
import { getStore, StayUnavailableError } from "../store";
import { getStudio, STUDIOS } from "../studios";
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
    } else if (booking.paymentProvider === "mock") {
      refundId = `rfnd_test_${Date.now().toString(36)}`;
    }
    // Admin-entered bookings were paid outside the website: the refund is recorded, and paid back by you.
  }

  const cancelled = await store.cancel(orderId, { refundAmount, refundId, reason });
  const notice = toNotice(cancelled);
  const emailStatus = notifyGuest && booking.guestEmail ? await sendCancellationEmail(notice, refundAmount) : "skipped";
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
        ? booking.paymentProvider === "manual"
          ? `Cancelled. A ${formatINR(refundAmount)} refund is recorded: please pay it back to the guest${emailStatus !== "skipped" ? ". The guest has been emailed" : ""}.`
          : `Cancelled. ${formatINR(refundAmount)} refund issued${emailStatus !== "skipped" ? " and the guest has been emailed" : ""}.`
        : `Cancelled with no refund${emailStatus !== "skipped" ? ". The guest has been emailed" : ""}.`,
  };
}

export async function resendConfirmation(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const booking = await getStore().get(String(form.get("orderId") ?? ""));
  if (!booking || booking.status !== "confirmed") return { error: "Only confirmed bookings have a confirmation to resend." };
  const notice = toNotice(booking);
  const [email, whatsapp] = await Promise.all([
    booking.guestEmail ? sendConfirmationEmail(notice) : Promise.resolve({ status: "skipped" as const }),
    sendWhatsAppConfirmation(notice),
  ]);
  await getStore().setNotifications(booking.orderId, email.status, whatsapp.status);
  revalidatePath("/admin", "layout");
  return { ok: true, message: booking.guestEmail ? `Email ${email.status}, WhatsApp ${whatsapp.status}.` : `WhatsApp ${whatsapp.status} (no email address on this booking).` };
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
  if (!b.guestEmail) return { error: "There's no email address on this booking. Send the review link on WhatsApp instead." };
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

// ── Prices ───────────────────────────────────────────────────────────────────

const price = z.coerce.number({ error: "Enter a price." }).int("Use whole rupees.").min(500, "Prices start at ₹500.").max(500_000, "That price looks too high.");

function refreshPrices() {
  updateTag("prices"); // public pages show the new prices straight away
  revalidatePath("/admin", "layout");
}

/** Saves every studio's weekday and weekend price. */
export async function saveRates(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const rates: Record<string, RateCard> = {};
  for (const studio of STUDIOS) {
    const rate = price.safeParse(form.get(`rate:${studio.slug}`));
    const weekend = price.safeParse(form.get(`weekend:${studio.slug}`));
    if (!rate.success) return { error: `${studio.name}, weekday price: ${rate.error.issues[0].message}` };
    if (!weekend.success) return { error: `${studio.name}, weekend price: ${weekend.error.issues[0].message}` };
    rates[studio.slug] = { rate: rate.data, weekendRate: weekend.data };
  }
  await getStore().saveRates(rates);
  refreshPrices();
  return { ok: true, message: "Prices saved. The website and checkout use them now." };
}

const specialSchema = z
  .object({
    studioSlug: z.string().refine((s) => s === "all" || Boolean(getStudio(s)), "Choose a studio, or all studios."),
    checkIn: z.string().refine(isValidISODate, "Choose the first night."),
    checkOut: z.string().refine(isValidISODate, "Choose the morning after the last night."),
    mode: z.enum(["fixed", "percent"]),
    value: z.coerce.number({ error: "Enter an amount." }).int("Use a whole number."),
    label: z.string().trim().max(40).default(""),
  })
  .refine((v) => dayNumber(v.checkOut) > dayNumber(v.checkIn), { message: "The end date must be after the first night.", path: ["checkOut"] })
  .refine((v) => (v.mode === "fixed" ? v.value >= 500 && v.value <= 500_000 : v.value !== 0 && v.value >= -80 && v.value <= 300), {
    message: "Use a nightly price between ₹500 and ₹5,00,000, or a change between −80% and +300%.",
    path: ["value"],
  });

/** Adds a special price for chosen dates: a set nightly price, or the normal price up or down by a percentage. */
export async function addSpecialRate(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const parsed = specialSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const v = parsed.data;
  const today = todayInIndia();
  if (dayNumber(v.checkOut) <= dayNumber(today)) return { error: "Those dates are already in the past." };
  if (dayNumber(v.checkOut) - dayNumber(v.checkIn) > 366) return { error: "Keep a special price to a year or less." };
  await getStore().addSpecialRate({ studioSlug: v.studioSlug === "all" ? null : v.studioSlug, checkIn: v.checkIn, checkOut: v.checkOut, mode: v.mode, value: v.value, label: v.label });
  refreshPrices();
  return { ok: true, message: "Special price added. The website uses it now." };
}

export async function removeSpecialRate(form: FormData) {
  await requireAdmin();
  await getStore().deleteSpecialRate(String(form.get("id") ?? ""));
  refreshPrices();
}

// ── Bookings taken by phone, WhatsApp or in person ───────────────────────────

const manualSchema = z
  .object({
    studioSlug: z.string().refine((s) => Boolean(getStudio(s)), "Choose a studio."),
    checkIn: z.string().refine(isValidISODate, "Choose the check-in date."),
    checkOut: z.string().refine(isValidISODate, "Choose the check-out date."),
    guests: z.coerce.number().int().min(1, "At least one guest.").max(10),
    guestName: z.string().trim().min(2, "Add the guest's name.").max(80),
    countryCode: z.string().regex(/^\+\d{1,4}$/, "Choose a country code."),
    phone: z.string().trim().regex(/^[\d\s-]{6,16}$/, "Add the guest's phone number."),
    email: z.union([z.literal(""), z.email("That email address doesn't look right.")]),
    amount: z.coerce.number({ error: "Enter the amount." }).int("Use whole rupees.").min(0).max(10_00_000),
    paymentMethod: z.enum(PAYMENT_METHODS, { error: "Choose how the guest paid." }),
    paymentRef: z.string().trim().max(60).default(""),
    notes: z.string().trim().max(500).default(""),
    sendConfirmation: z.literal("on").optional(),
  })
  .refine((v) => dayNumber(v.checkOut) > dayNumber(v.checkIn), { message: "Check-out must be after check-in.", path: ["checkOut"] });

/** Records a booking taken outside the website. The nights close on the website straight away. */
export async function createManualBooking(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const parsed = manualSchema.safeParse({ ...Object.fromEntries(form), email: String(form.get("email") ?? "").trim() });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const v = parsed.data;
  const studio = getStudio(v.studioSlug)!;
  const today = todayInIndia();
  if (v.guests > studio.maxGuests) return { error: `${studio.name} sleeps up to ${studio.maxGuests}.` };
  if (dayNumber(v.checkOut) <= dayNumber(today)) return { error: "That stay has already ended." };
  if (dayNumber(v.checkIn) < dayNumber(today) - 60) return { error: "Check-in can be at most 60 days ago." };
  if (dayNumber(v.checkOut) - dayNumber(v.checkIn) > 365) return { error: "Keep a booking to a year or less." };

  // Split what the guest paid into room and GST the same way the website price would be.
  const quote = quoteStay(await loadPricing(), studio.slug, v.checkIn, v.checkOut);
  const gst = quote.total ? Math.round((v.amount * quote.gst) / quote.total) : 0;
  const orderId = `manual_${randomBytes(9).toString("hex")}`;

  let booking;
  try {
    booking = await getStore().createManualBooking(
      {
        orderId,
        studioSlug: studio.slug,
        checkIn: v.checkIn,
        checkOut: v.checkOut,
        guests: v.guests,
        guestName: v.guestName,
        guestEmail: v.email,
        guestPhone: `${v.countryCode.replace("+", "")}${v.phone.replace(/\D/g, "").replace(/^0+/, "")}`,
        specialRequests: v.notes,
        subtotal: v.amount - gst,
        gst,
        total: v.amount,
        paymentMethod: v.paymentMethod,
        paymentId: v.paymentRef || null,
      },
      () => generateBookingReference(v.checkIn)
    );
  } catch (err) {
    if (err instanceof StayUnavailableError) return { error: "Some of those nights are already booked or blocked. Check the calendar on the Overview page." };
    throw err;
  }

  if (v.sendConfirmation) {
    const notice = toNotice(booking);
    const [email, whatsapp] = await Promise.all([
      booking.guestEmail ? sendConfirmationEmail(notice) : Promise.resolve({ status: "skipped" as const }),
      sendWhatsAppConfirmation(notice),
    ]);
    await getStore().setNotifications(orderId, email.status, whatsapp.status);
  }
  revalidatePath("/admin", "layout");
  redirect(`/admin/bookings/${encodeURIComponent(orderId)}?added=1`);
}
