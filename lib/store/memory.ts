import "server-only";
import { dayNumber } from "../dates";
import { StayUnavailableError, type Booking, type BookingStore } from "./types";

const overlaps = (a: Booking, checkIn: string, checkOut: string) =>
  dayNumber(a.checkIn) < dayNumber(checkOut) && dayNumber(a.checkOut) > dayNumber(checkIn);

const isLive = (b: Booking) =>
  b.status === "confirmed" || (b.status === "pending" && Date.parse(b.holdExpiresAt) > Date.now());

/** Demo-mode store. Lives in process memory (survives hot reload, not restarts). */
export function createMemoryStore(): BookingStore {
  const g = globalThis as unknown as { __unsBookings?: Map<string, Booking> };
  const db = (g.__unsBookings ??= new Map());

  return {
    async createHold(input) {
      const clash = [...db.values()].some(
        (b) => b.studioSlug === input.studioSlug && isLive(b) && overlaps(b, input.checkIn, input.checkOut)
      );
      if (clash) throw new StayUnavailableError();
      const { holdMinutes, ...rest } = input;
      const booking: Booking = {
        ...rest,
        reference: null,
        status: "pending",
        holdExpiresAt: new Date(Date.now() + holdMinutes * 60_000).toISOString(),
        paymentId: null,
        emailStatus: null,
        whatsappStatus: null,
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
      Object.assign(b, { status: "confirmed", reference, paymentId: payment.paymentId });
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
      return out;
    },
  };
}
