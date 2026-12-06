import "server-only";
import postgres from "postgres";
import { StayUnavailableError, type Booking, type BookingStore, type HoldInput } from "./types";

type Row = Record<string, unknown>;

const COLUMNS = `order_id, reference, studio_slug, check_in::text AS check_in, check_out::text AS check_out, guests,
  guest_name, guest_email, guest_phone, special_requests, subtotal, gst, total, status,
  hold_expires_at, payment_provider, payment_id, email_status, whatsapp_status`;

function toBooking(r: Row): Booking {
  return {
    orderId: r.order_id as string,
    reference: (r.reference as string) ?? null,
    studioSlug: r.studio_slug as string,
    checkIn: r.check_in as string,
    checkOut: r.check_out as string,
    guests: r.guests as number,
    guestName: r.guest_name as string,
    guestEmail: r.guest_email as string,
    guestPhone: r.guest_phone as string,
    specialRequests: r.special_requests as string,
    subtotal: r.subtotal as number,
    gst: r.gst as number,
    total: r.total as number,
    status: r.status as Booking["status"],
    holdExpiresAt: new Date(r.hold_expires_at as string).toISOString(),
    paymentProvider: r.payment_provider as Booking["paymentProvider"],
    paymentId: (r.payment_id as string) ?? null,
    emailStatus: (r.email_status as string) ?? null,
    whatsappStatus: (r.whatsapp_status as string) ?? null,
  };
}

const isExclusionViolation = (e: unknown) => (e as { code?: string })?.code === "23P01";
const isUniqueViolation = (e: unknown) => (e as { code?: string })?.code === "23505";

export function createPostgresStore(url: string): BookingStore {
  // Small pool, no prepared statements: safe behind PgBouncer / serverless poolers.
  const sql = postgres(url, { max: 3, prepare: false, idle_timeout: 20, onnotice: () => {} });

  return {
    async createHold(input: HoldInput) {
      try {
        return await sql.begin(async (tx) => {
          // Lapsed holds stop blocking the calendar.
          await tx`UPDATE bookings SET status = 'expired'
                   WHERE status = 'pending' AND hold_expires_at < now() AND studio_slug = ${input.studioSlug}`;
          const [blocked] = await tx`SELECT 1 FROM blocked_dates
                   WHERE studio_slug = ${input.studioSlug}
                     AND daterange(check_in, check_out, '[)') && daterange(${input.checkIn}::date, ${input.checkOut}::date, '[)')
                   LIMIT 1`;
          if (blocked) throw new StayUnavailableError();
          const [row] = await tx.unsafe(
            `INSERT INTO bookings (order_id, studio_slug, check_in, check_out, guests, guest_name, guest_email, guest_phone,
               special_requests, subtotal, gst, total, status, hold_expires_at, payment_provider)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'pending', now() + make_interval(mins => $13), $14)
             RETURNING ${COLUMNS}`,
            [
              input.orderId, input.studioSlug, input.checkIn, input.checkOut, input.guests, input.guestName,
              input.guestEmail, input.guestPhone, input.specialRequests, input.subtotal, input.gst, input.total,
              input.holdMinutes, input.paymentProvider,
            ]
          );
          return toBooking(row);
        });
      } catch (e) {
        if (isExclusionViolation(e)) throw new StayUnavailableError();
        throw e;
      }
    },

    async release(orderId) {
      await sql`UPDATE bookings SET status = 'cancelled' WHERE order_id = ${orderId} AND status = 'pending'`;
    },

    async get(orderId) {
      const [row] = await sql.unsafe(`SELECT ${COLUMNS} FROM bookings WHERE order_id = $1`, [orderId]);
      return row ? toBooking(row) : null;
    },

    async confirm(orderId, payment) {
      for (let attempt = 0; attempt < 5; attempt++) {
        try {
          return await sql.begin(async (tx) => {
            const [current] = await tx.unsafe(`SELECT ${COLUMNS} FROM bookings WHERE order_id = $1 FOR UPDATE`, [orderId]);
            if (!current) throw new Error(`No booking for order ${orderId}`);
            const booking = toBooking(current);
            if (booking.status === "confirmed") return { booking, newly: false };
            if (booking.status === "refunded") throw new StayUnavailableError();
            // pending, expired or cancelled-by-retry: the guest paid, so try to claim the nights.
            const [row] = await tx.unsafe(
              `UPDATE bookings SET status = 'confirmed', reference = $2, payment_id = $3, confirmed_at = now()
               WHERE order_id = $1 RETURNING ${COLUMNS}`,
              [orderId, payment.reference(), payment.paymentId]
            );
            return { booking: toBooking(row), newly: true };
          });
        } catch (e) {
          if (isExclusionViolation(e)) throw new StayUnavailableError();
          if (isUniqueViolation(e) && attempt < 4) continue; // reference collision: mint another
          throw e;
        }
      }
      throw new Error("Could not allocate a booking reference.");
    },

    async markRefunded(orderId, paymentId) {
      await sql`UPDATE bookings SET status = 'refunded', payment_id = ${paymentId} WHERE order_id = ${orderId}`;
    },

    async setNotifications(orderId, email, whatsapp) {
      await sql`UPDATE bookings SET email_status = ${email}, whatsapp_status = ${whatsapp} WHERE order_id = ${orderId}`;
    },

    async occupancy(from, to) {
      const rows = await sql`
        SELECT studio_slug, check_in::text AS check_in, check_out::text AS check_out FROM bookings
         WHERE (status = 'confirmed' OR (status = 'pending' AND hold_expires_at > now()))
           AND check_out > ${from}::date AND check_in < ${to}::date
        UNION ALL
        SELECT studio_slug, check_in::text, check_out::text FROM blocked_dates
         WHERE check_out > ${from}::date AND check_in < ${to}::date`;
      const out: Record<string, [string, string][]> = {};
      for (const r of rows) (out[r.studio_slug as string] ??= []).push([r.check_in as string, r.check_out as string]);
      return out;
    },
  };
}
