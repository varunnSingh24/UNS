import "server-only";
import { dayNumber } from "../dates";
import { randomBytes } from "node:crypto";
import type { RateCard, SpecialRate } from "../pricing";
import {
  ReviewExistsError,
  StayUnavailableError,
  type Block,
  type Booking,
  type BookingStore,
  type Review,
  type ReviewSummary,
} from "./types";

const overlaps = (a: Booking, checkIn: string, checkOut: string) =>
  dayNumber(a.checkIn) < dayNumber(checkOut) && dayNumber(a.checkOut) > dayNumber(checkIn);

const isLive = (b: Booking) =>
  b.status === "confirmed" || (b.status === "pending" && Date.parse(b.holdExpiresAt) > Date.now());

const demo = (id: number, studioSlug: string, guestName: string, guestCity: string, tripType: Review["tripType"], rating: number, title: string, body: string, stayMonth: string, extra: Partial<Review> = {}): Review => ({
  id: `demo-${id}`, studioSlug, orderId: null, guestName, guestCity, tripType, rating, title, body, stayMonth,
  source: "demo", verified: false, status: "published", featured: false, hostReply: null, hostReplyAt: null,
  createdAt: new Date(Date.now() - id * 3 * 86_400_000).toISOString(), ...extra,
});

/**
 * Preview-only sample reviews so the design can be seen in demo mode. They are labelled
 * "demo" and are never created outside the in-memory store, which production never uses.
 */
const DEMO_REVIEWS: Review[] = [
  demo(1, "the-horizon-loft", "Sample guest A.", "Mumbai", "getaway", 5, "Sunsets from the loft", "Sample text for the design preview. A paragraph like this will be a real guest's own words about their stay, shown exactly as written.", "2026-11", { featured: true, hostReply: "Sample host reply. Your real replies appear here, in your own voice.", hostReplyAt: new Date().toISOString() }),
  demo(2, "nova-apex-01", "Sample guest B.", "Bengaluru", "business", 5, "Quiet, fast Wi-Fi, a proper desk", "Sample text for the design preview. Reviews come only from guests who completed a stay, and are published unedited.", "2026-11", { featured: true }),
  demo(3, "the-fairway-suite", "Sample guest C.", "Pune", "celebration", 4, "A weekend that felt like a resort", "Sample text for the design preview. Guests can describe what they loved, and what could be better.", "2026-10"),
  demo(4, "nova-apex-04", "Sample guest D.", "Hyderabad", "extended", 5, "Six weeks, felt like home", "Sample text for the design preview. Long stays, weekend breaks and business trips all show up here.", "2026-10", { hostReply: "Sample host reply for the design preview." , hostReplyAt: new Date().toISOString() }),
  demo(5, "the-pavilion-studio", "Sample guest E.", "Delhi", "getaway", 5, "Woke up to the trees", "Sample text for the design preview.", "2026-09"),
  demo(6, "nova-apex-06", "Sample guest F.", "Mumbai", "business", 4, "The balcony made the trip", "Sample text for the design preview.", "2026-09"),
];

/** Demo-mode store. Lives in process memory (survives hot reload, not restarts). */
export function createMemoryStore(): BookingStore {
  const g = globalThis as unknown as { __unsBookings?: Map<string, Booking> };
  const db = (g.__unsBookings ??= new Map());
  const gb = globalThis as unknown as { __unsBlocks?: Map<string, Block> };
  const blocks = (gb.__unsBlocks ??= new Map());
  const gr = globalThis as unknown as { __unsReviews?: Map<string, Review> };
  const reviews = (gr.__unsReviews ??= new Map(DEMO_REVIEWS.map((r) => [r.id, r])));
  const gp = globalThis as unknown as { __unsRates?: Map<string, RateCard>; __unsSpecials?: Map<string, SpecialRate> };
  const rates: Map<string, RateCard> = (gp.__unsRates ??= new Map());
  const specials: Map<string, SpecialRate> = (gp.__unsSpecials ??= new Map());
  const newToken = () => randomBytes(18).toString("base64url");
  const blockClash = (slug: string, checkIn: string, checkOut: string) =>
    [...blocks.values()].some(
      (k) => k.studioSlug === slug && dayNumber(k.checkIn) < dayNumber(checkOut) && dayNumber(k.checkOut) > dayNumber(checkIn)
    );

  return {
    async createHold(input) {
      const clash = [...db.values()].some(
        (b) => b.studioSlug === input.studioSlug && isLive(b) && overlaps(b, input.checkIn, input.checkOut)
      );
      if (clash || blockClash(input.studioSlug, input.checkIn, input.checkOut)) throw new StayUnavailableError();
      const { holdMinutes, ...rest } = input;
      const booking: Booking = {
        ...rest,
        paymentMethod: null,
        reference: null,
        status: "pending",
        holdExpiresAt: new Date(Date.now() + holdMinutes * 60_000).toISOString(),
        paymentId: null,
        emailStatus: null,
        whatsappStatus: null,
        createdAt: new Date().toISOString(),
        confirmedAt: null,
        cancelledAt: null,
        refundAmount: null,
        refundId: null,
        cancelReason: null,
        reviewToken: null,
        reviewRequestedAt: null,
      };
      db.set(input.orderId, booking);
      return booking;
    },
    async release(orderId) {
      const b = db.get(orderId);
      if (b?.status === "pending") b.status = "cancelled";
    },
    async get(orderId) {
      return db.get(orderId) ?? null;
    },
    async confirm(orderId, payment) {
      const b = db.get(orderId);
      if (!b) throw new Error(`No booking for order ${orderId}`);
      if (b.status === "confirmed") return { booking: b, newly: false };
      if (b.status === "refunded") throw new StayUnavailableError();
      const clash = [...db.values()].some(
        (o) => o !== b && o.studioSlug === b.studioSlug && isLive(o) && overlaps(o, b.checkIn, b.checkOut)
      );
      if (clash) throw new StayUnavailableError();
      const taken = new Set([...db.values()].map((o) => o.reference));
      let reference = payment.reference();
      while (taken.has(reference)) reference = payment.reference();
      Object.assign(b, { status: "confirmed", reference, paymentId: payment.paymentId, confirmedAt: new Date().toISOString(), reviewToken: b.reviewToken ?? newToken() });
      return { booking: b, newly: true };
    },
    async markRefunded(orderId, paymentId) {
      const b = db.get(orderId);
      if (b) Object.assign(b, { status: "refunded", paymentId });
    },
    async setNotifications(orderId, email, whatsapp) {
      const b = db.get(orderId);
      if (b) Object.assign(b, { emailStatus: email, whatsappStatus: whatsapp });
    },
    async occupancy(from, to) {
      const out: Record<string, [string, string][]> = {};
      for (const b of db.values()) {
        if (isLive(b) && overlaps(b, from, to)) (out[b.studioSlug] ??= []).push([b.checkIn, b.checkOut]);
      }
      for (const k of blocks.values()) {
        if (dayNumber(k.checkOut) > dayNumber(from) && dayNumber(k.checkIn) < dayNumber(to)) (out[k.studioSlug] ??= []).push([k.checkIn, k.checkOut]);
      }
      return out;
    },

    async list(filter, today) {
      const t = dayNumber(today);
      const q = filter.q?.trim().toLowerCase();
      const rows = [...db.values()].filter((b) => {
        const v = filter.view;
        const ok =
          (v === "upcoming" && b.status === "confirmed" && dayNumber(b.checkOut) >= t) ||
          (v === "past" && b.status === "confirmed" && dayNumber(b.checkOut) < t) ||
          (v === "cancelled" && ((b.status === "cancelled" && b.confirmedAt) || b.status === "refunded")) ||
          (v === "pending" && b.status === "pending" && isLive(b)) ||
          (v === "all" && (Boolean(b.confirmedAt) || b.status === "refunded"));
        if (!ok) return false;
        if (!q) return true;
        return [b.reference, b.guestName, b.guestEmail, b.guestPhone].some((f) => f?.toLowerCase().includes(q));
      });
      const asc = filter.view === "upcoming" || filter.view === "pending";
      rows.sort((a, b) => (asc ? 1 : -1) * (dayNumber(a.checkIn) - dayNumber(b.checkIn)));
      return rows.slice(0, filter.limit ?? 200);
    },

    async liveBetween(from, to) {
      return [...db.values()].filter((b) => isLive(b) && overlaps(b, from, to)).sort((a, b) => dayNumber(a.checkIn) - dayNumber(b.checkIn));
    },

    async cancel(orderId, info) {
      const b = db.get(orderId);
      if (!b || b.status !== "confirmed") throw new Error("Only confirmed bookings can be cancelled.");
      Object.assign(b, {
        status: "cancelled",
        cancelledAt: new Date().toISOString(),
        refundAmount: info.refundAmount,
        refundId: info.refundId,
        cancelReason: info.reason,
      });
      return b;
    },

    async listBlocks(from) {
      return [...blocks.values()].filter((k) => dayNumber(k.checkOut) > dayNumber(from)).sort((a, b) => dayNumber(a.checkIn) - dayNumber(b.checkIn));
    },

    async addBlock(k) {
      const clash = [...db.values()].some((b) => b.studioSlug === k.studioSlug && isLive(b) && overlaps(b, k.checkIn, k.checkOut));
      if (clash) throw new StayUnavailableError();
      const block = { ...k, id: String(Date.now()) + Math.floor(Math.random() * 1000) };
      blocks.set(block.id, block);
      return block;
    },

    async deleteBlock(id) {
      blocks.delete(id);
    },

    async createManualBooking(input, reference) {
      const clash = [...db.values()].some((b) => b.studioSlug === input.studioSlug && isLive(b) && overlaps(b, input.checkIn, input.checkOut));
      if (clash || blockClash(input.studioSlug, input.checkIn, input.checkOut)) throw new StayUnavailableError();
      const taken = new Set([...db.values()].map((o) => o.reference));
      let ref = reference();
      while (taken.has(ref)) ref = reference();
      const now = new Date().toISOString();
      const booking: Booking = {
        ...input,
        reference: ref,
        status: "confirmed",
        holdExpiresAt: now,
        paymentProvider: "manual",
        emailStatus: "skipped",
        whatsappStatus: "skipped",
        createdAt: now,
        confirmedAt: now,
        cancelledAt: null,
        refundAmount: null,
        refundId: null,
        cancelReason: null,
        reviewToken: newToken(),
        reviewRequestedAt: null,
      };
      db.set(input.orderId, booking);
      return booking;
    },

    // ── Prices ──
    async getRates() {
      return Object.fromEntries(rates);
    },
    async saveRates(next) {
      for (const [slug, card] of Object.entries(next)) rates.set(slug, card);
    },
    async listSpecialRates(from) {
      return [...specials.values()].filter((s) => dayNumber(s.checkOut) > dayNumber(from)).sort((a, b) => dayNumber(a.checkIn) - dayNumber(b.checkIn));
    },
    async addSpecialRate(input) {
      const special: SpecialRate = { ...input, id: String(Date.now()) + Math.floor(Math.random() * 1000), createdAt: new Date().toISOString() };
      specials.set(special.id, special);
      return special;
    },
    async deleteSpecialRate(id) {
      specials.delete(id);
    },

    // ── Reviews ──
    async getByReviewToken(token) {
      return [...db.values()].find((b) => b.reviewToken === token && b.status === "confirmed") ?? null;
    },
    async createReview(input) {
      if (input.orderId && [...reviews.values()].some((r) => r.orderId === input.orderId)) throw new ReviewExistsError();
      const review: Review = { ...input, id: `r-${Date.now()}-${Math.floor(Math.random() * 1e4)}`, status: "published", featured: false, hostReply: null, hostReplyAt: null, createdAt: new Date().toISOString() };
      reviews.set(review.id, review);
      return review;
    },
    async getReviewByOrder(orderId) {
      return [...reviews.values()].find((r) => r.orderId === orderId) ?? null;
    },
    async listReviews({ studioSlug, limit = 50, includeHidden = false, featuredFirst = false }) {
      return [...reviews.values()]
        .filter((r) => (includeHidden || r.status === "published") && (!studioSlug || r.studioSlug === studioSlug))
        .sort((a, b) => (featuredFirst ? Number(b.featured) - Number(a.featured) : 0) || Date.parse(b.createdAt) - Date.parse(a.createdAt))
        .slice(0, limit);
    },
    async reviewSummary(studioSlug) {
      const rows = [...reviews.values()].filter((r) => r.status === "published" && (!studioSlug || r.studioSlug === studioSlug));
      const distribution: ReviewSummary["distribution"] = [0, 0, 0, 0, 0];
      for (const r of rows) distribution[r.rating - 1]++;
      const count = rows.length;
      const average = count ? rows.reduce((s, r) => s + r.rating, 0) / count : 0;
      const latestAt = rows.length ? rows.map((r) => r.createdAt).sort().at(-1)! : null;
      return { count, average, distribution, latestAt };
    },
    async setReviewStatus(id, status) {
      const r = reviews.get(id);
      if (r) r.status = status;
    },
    async setReviewFeatured(id, featured) {
      const r = reviews.get(id);
      if (r) r.featured = featured;
    },
    async setReviewReply(id, reply) {
      const r = reviews.get(id);
      if (r) Object.assign(r, { hostReply: reply, hostReplyAt: reply ? new Date().toISOString() : null });
    },
    async dueReviewRequests(today, windowDays) {
      const t = dayNumber(today);
      return [...db.values()].filter(
        (b) => b.status === "confirmed" && !b.reviewRequestedAt && b.reviewToken && b.guestEmail && dayNumber(b.checkOut) < t && dayNumber(b.checkOut) >= t - windowDays && ![...reviews.values()].some((r) => r.orderId === b.orderId)
      );
    },
    async markReviewRequested(orderId) {
      const b = db.get(orderId);
      if (b) b.reviewRequestedAt = new Date().toISOString();
    },
    async hostedStats(today) {
      const done = [...db.values()].filter((b) => b.status === "confirmed" && dayNumber(b.checkOut) < dayNumber(today));
      return { stays: done.length, nights: done.reduce((s, b) => s + (dayNumber(b.checkOut) - dayNumber(b.checkIn)), 0) };
    },
  };
}
