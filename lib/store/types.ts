import type { RateCard, SpecialRate } from "../pricing";

export type BookingStatus = "pending" | "confirmed" | "expired" | "cancelled" | "refunded";
/** razorpay / mock: paid on the website · manual: entered in the admin (phone, WhatsApp, walk-in). */
export type PaymentProvider = "razorpay" | "mock" | "manual";

export type Booking = {
  orderId: string;
  reference: string | null;
  studioSlug: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  specialRequests: string;
  subtotal: number;
  gst: number;
  total: number;
  status: BookingStatus;
  holdExpiresAt: string;
  paymentProvider: PaymentProvider;
  paymentId: string | null;
  /** Bookings entered in the admin: how the guest paid ("UPI", "Cash", "Pay at check-in"…). */
  paymentMethod: string | null;
  emailStatus: string | null;
  whatsappStatus: string | null;
  createdAt: string;
  confirmedAt: string | null;
  cancelledAt: string | null;
  refundAmount: number | null;
  refundId: string | null;
  cancelReason: string | null;
  /** Secret link token that lets this guest review their stay. */
  reviewToken: string | null;
  reviewRequestedAt: string | null;
};

export type ReviewSource = "direct" | "airbnb" | "google" | "booking" | "other" | "demo";
export type TripType = "business" | "getaway" | "extended" | "celebration";
export type ReviewStatus = "published" | "hidden";

export type Review = {
  id: string;
  studioSlug: string;
  /** Set for reviews written through the site by a guest with a completed booking. */
  orderId: string | null;
  guestName: string;
  guestCity: string;
  tripType: TripType | null;
  rating: number;
  title: string;
  body: string;
  /** YYYY-MM of the stay */
  stayMonth: string;
  source: ReviewSource;
  /** True only for reviews linked to a paid, completed booking made on this site. */
  verified: boolean;
  status: ReviewStatus;
  featured: boolean;
  hostReply: string | null;
  hostReplyAt: string | null;
  createdAt: string;
};

export type ReviewInput = Omit<Review, "id" | "status" | "featured" | "hostReply" | "hostReplyAt" | "createdAt">;

export type ReviewSummary = {
  count: number;
  average: number;
  /** index 0 = 1 star … index 4 = 5 stars */
  distribution: [number, number, number, number, number];
  latestAt: string | null;
};

export class ReviewExistsError extends Error {
  constructor() {
    super("This stay has already been reviewed.");
  }
}

export type Block = { id: string; studioSlug: string; checkIn: string; checkOut: string; reason: string };

export type BookingFilter = {
  /** upcoming: confirmed, checking out today or later · past: confirmed, already left · cancelled · pending */
  view: "upcoming" | "past" | "cancelled" | "pending" | "all";
  q?: string;
  limit?: number;
};

export type HoldInput = Omit<
  Booking,
  | "reference" | "status" | "paymentId" | "emailStatus" | "whatsappStatus" | "holdExpiresAt"
  | "createdAt" | "confirmedAt" | "cancelledAt" | "refundAmount" | "refundId" | "cancelReason"
  | "reviewToken" | "reviewRequestedAt" | "paymentMethod"
> & { holdMinutes: number };

/** A booking taken by phone, WhatsApp or in person, entered in the admin. Confirmed straight away. */
export type ManualBookingInput = Pick<
  Booking,
  | "orderId" | "studioSlug" | "checkIn" | "checkOut" | "guests" | "guestName" | "guestEmail" | "guestPhone"
  | "specialRequests" | "subtotal" | "gst" | "total" | "paymentMethod" | "paymentId"
>;

/** Thrown when the nights are no longer free. */
export class StayUnavailableError extends Error {
  constructor() {
    super("Those dates were just taken. Please choose another stay.");
  }
}

export interface BookingStore {
  /** Reserves the nights for a few minutes while the guest pays. */
  createHold(input: HoldInput): Promise<Booking>;
  /** Frees a pending hold (e.g. the guest retried payment). */
  release(orderId: string): Promise<void>;
  get(orderId: string): Promise<Booking | null>;
  /**
   * Marks a paid booking confirmed. Idempotent: returns `newly: false` when it
   * was already confirmed. Throws StayUnavailableError if the hold lapsed and
   * someone else took the nights in the meantime.
   */
  confirm(orderId: string, payment: { paymentId: string; reference: () => string }): Promise<{ booking: Booking; newly: boolean }>;
  markRefunded(orderId: string, paymentId: string): Promise<void>;
  setNotifications(orderId: string, email: string, whatsapp: string): Promise<void>;
  /** Held + confirmed stays and owner blocks overlapping [from, to). */
  occupancy(from: string, to: string): Promise<Record<string, [string, string][]>>;

  // ── Admin ──
  list(filter: BookingFilter, today: string): Promise<Booking[]>;
  /** Live bookings (held or confirmed) overlapping [from, to), for the occupancy calendar. */
  liveBetween(from: string, to: string): Promise<Booking[]>;
  /** Cancels a confirmed booking and frees its nights. */
  cancel(orderId: string, info: { refundAmount: number; refundId: string | null; reason: string }): Promise<Booking>;
  listBlocks(from: string): Promise<Block[]>;
  /** Throws StayUnavailableError if a live booking overlaps. */
  addBlock(block: Omit<Block, "id">): Promise<Block>;
  deleteBlock(id: string): Promise<void>;

  /** Adds a confirmed booking taken outside the website. Throws StayUnavailableError if the nights are booked or blocked. */
  createManualBooking(input: ManualBookingInput, reference: () => string): Promise<Booking>;

  // ── Prices ──
  /** Prices saved in the admin, by studio (studios never saved are missing). */
  getRates(): Promise<Record<string, RateCard>>;
  saveRates(rates: Record<string, RateCard>): Promise<void>;
  /** Special prices still in effect on or after `from`. */
  listSpecialRates(from: string): Promise<SpecialRate[]>;
  addSpecialRate(input: Omit<SpecialRate, "id" | "createdAt">): Promise<SpecialRate>;
  deleteSpecialRate(id: string): Promise<void>;

  // ── Reviews ──
  getByReviewToken(token: string): Promise<Booking | null>;
  /** Throws ReviewExistsError when this booking already has a review. */
  createReview(input: ReviewInput): Promise<Review>;
  getReviewByOrder(orderId: string): Promise<Review | null>;
  /** Published reviews, newest first (featured first when `featuredFirst`). */
  listReviews(opts: { studioSlug?: string; limit?: number; includeHidden?: boolean; featuredFirst?: boolean }): Promise<Review[]>;
  /** Summary over published reviews; all studios when `studioSlug` is omitted. */
  reviewSummary(studioSlug?: string): Promise<ReviewSummary>;
  setReviewStatus(id: string, status: ReviewStatus): Promise<void>;
  setReviewFeatured(id: string, featured: boolean): Promise<void>;
  setReviewReply(id: string, reply: string | null): Promise<void>;
  /** Confirmed stays that ended before `today` (within `windowDays`) with no review request sent yet and no review. */
  dueReviewRequests(today: string, windowDays: number): Promise<Booking[]>;
  markReviewRequested(orderId: string): Promise<void>;
  /** Completed confirmed stays (check-out before today) and their total nights. */
  hostedStats(today: string): Promise<{ stays: number; nights: number }>;
}
