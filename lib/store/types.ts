export type BookingStatus = "pending" | "confirmed" | "expired" | "cancelled" | "refunded";
export type PaymentProvider = "razorpay" | "mock";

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
  emailStatus: string | null;
  whatsappStatus: string | null;
};

export type HoldInput = Omit<
  Booking,
  "reference" | "status" | "paymentId" | "emailStatus" | "whatsappStatus" | "holdExpiresAt"
> & { holdMinutes: number };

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
}
