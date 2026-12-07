import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { todayInIndia } from "./booking-server";
import { getStore, NotConfiguredError, type Review, type ReviewSummary } from "./store";

export type StudioRating = { average: number; count: number };

export type ReviewSnapshot = {
  reviews: Review[];
  overall: ReviewSummary;
  perStudio: Record<string, StudioRating>;
  hosted: { stays: number; nights: number };
};

const EMPTY: ReviewSnapshot = {
  reviews: [],
  overall: { count: 0, average: 0, distribution: [0, 0, 0, 0, 0], latestAt: null },
  perStudio: {},
  hosted: { stays: 0, nights: 0 },
};

/**
 * Everything the public pages need about reviews, in one cached read. It refreshes
 * every minute or two, and immediately when a review is published, hidden or replied to
 * (see updateTag("reviews") in the review actions).
 */
export async function getReviewSnapshot(): Promise<ReviewSnapshot> {
  "use cache";
  cacheTag("reviews");
  cacheLife("minutes");
  try {
    const store = getStore();
    const [reviews, overall, hosted] = await Promise.all([
      store.listReviews({ limit: 500, featuredFirst: true }),
      store.reviewSummary(),
      store.hostedStats(todayInIndia()),
    ]);
    const perStudio: Record<string, StudioRating> = {};
    const acc: Record<string, { sum: number; count: number }> = {};
    for (const r of reviews) {
      const a = (acc[r.studioSlug] ??= { sum: 0, count: 0 });
      a.sum += r.rating;
      a.count++;
    }
    for (const [slug, a] of Object.entries(acc)) perStudio[slug] = { average: a.sum / a.count, count: a.count };
    return { reviews, overall, perStudio, hosted };
  } catch (err) {
    if (!(err instanceof NotConfiguredError)) console.error("[reviews] could not load", err);
    return EMPTY;
  }
}
