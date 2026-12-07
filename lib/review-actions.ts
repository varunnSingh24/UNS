"use server";

import { headers } from "next/headers";
import { updateTag } from "next/cache";
import { todayInIndia } from "./booking-server";
import { dayNumber } from "./dates";
import { sendOpsEmail } from "./notify/email";
import { rateLimitedKey } from "./rate-limit";
import { reviewFormSchema, type ReviewActionState } from "./review-schema";
import { getStore, ReviewExistsError } from "./store";
import { getStudio } from "./studios";

/** A guest submits the review for their own completed stay, via their private link. */
export async function submitReview(_: ReviewActionState, form: FormData): Promise<ReviewActionState> {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (rateLimitedKey(`review:${ip}`, 6, 15 * 60_000)) return { error: "Too many attempts. Please try again in a few minutes." };

  const parsed = reviewFormSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[String(i.path[0])] ??= i.message;
    return { fieldErrors, error: Object.values(fieldErrors)[0] };
  }
  const f = parsed.data;

  const store = getStore();
  const booking = await store.getByReviewToken(f.token);
  const studio = booking && getStudio(booking.studioSlug);
  if (!booking || !studio) return { error: "This review link isn't valid. Please use the link from your email." };
  if (dayNumber(booking.checkOut) >= dayNumber(todayInIndia())) return { error: "Reviews open once your stay is over. Please come back after check-out." };

  try {
    const review = await store.createReview({
      studioSlug: booking.studioSlug,
      orderId: booking.orderId,
      guestName: f.displayName,
      guestCity: f.city,
      tripType: f.tripType ?? null,
      rating: f.rating,
      title: f.title,
      body: f.body,
      stayMonth: booking.checkOut.slice(0, 7),
      source: "direct",
      verified: true,
    });
    updateTag("reviews");
    // Best-effort heads-up so the team can reply quickly.
    void sendOpsEmail(`${"★".repeat(review.rating)}${"☆".repeat(5 - review.rating)} New review · ${studio.name}`, [
      `${review.guestName}${review.guestCity ? `, ${review.guestCity}` : ""} · booking ${booking.reference ?? ""}`,
      review.title,
      review.body,
      `Reply from the admin: /admin/reviews`,
    ]);
    return { ok: true, rating: review.rating };
  } catch (err) {
    if (err instanceof ReviewExistsError) return { error: "You've already reviewed this stay. Thank you!" };
    console.error("[reviews] submit failed", err);
    return { error: "Something went wrong saving your review. Please try again." };
  }
}
