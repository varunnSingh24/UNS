import "server-only";
import { dayNumber } from "../dates";
import { StayUnavailableError, type Block, type Booking, type BookingStore } from "./types";

const overlaps = (a: Booking, checkIn: string, checkOut: string) =>
  dayNumber(a.checkIn) < dayNumber(checkOut) && dayNumber(a.checkOut) > dayNumber(checkIn);

const isLive = (b: Booking) =>
  b.status === "confirmed" || (b.status === "pending" && Date.parse(b.holdExpiresAt) > Date.now());

/** Demo-mode store. Lives in process memory (survives hot reload, not restarts). */
export function createMemoryStore(): BookingStore {
  const g = globalThis as unknown as { __unsBookings?: Map<string, Booking> };
  const db = (g.__unsBookings ??= new Map());
  const gb = globalThis as unknown as { __unsBlocks?: Map<string, Block> };
  const blocks = (gb.__unsBlocks ??= new Map());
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
      Object.assign(b, { status: "confirmed", reference, paymentId: payment.paymentId, confirmedAt: new Date().toISOString() });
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
  };
}
