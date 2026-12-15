import "server-only";
import postgres from "postgres";
import type { RateCard, SpecialRate } from "../pricing";
import {
  ReviewExistsError,
  StayUnavailableError,
  type Block,
  type Booking,
  type BookingStore,
  type HoldInput,
  type Review,
  type ReviewSummary,
} from "./types";

type Row = Record<string, unknown>;

const COLUMNS = `order_id, reference, studio_slug, check_in::text AS check_in, check_out::text AS check_out, guests,
  guest_name, guest_email, guest_phone, special_requests, subtotal, gst, total, status,
  hold_expires_at, payment_provider, payment_id, email_status, whatsapp_status, created_at, confirmed_at,
  cancelled_at, refund_amount, refund_id, cancel_reason, review_token, review_requested_at, payment_method`;

const REVIEW_COLUMNS = `id, studio_slug, order_id, guest_name, guest_city, trip_type, rating, title, body, stay_month, source,
  verified, status, featured, host_reply, host_reply_at, created_at`;

const iso = (v: unknown) => (v ? new Date(v as string).toISOString() : null);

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
    paymentMethod: (r.payment_method as string) ?? null,
    emailStatus: (r.email_status as string) ?? null,
    whatsappStatus: (r.whatsapp_status as string) ?? null,
    createdAt: iso(r.created_at)!,
    confirmedAt: iso(r.confirmed_at),
    cancelledAt: iso(r.cancelled_at),
    refundAmount: (r.refund_amount as number) ?? null,
    refundId: (r.refund_id as string) ?? null,
    cancelReason: (r.cancel_reason as string) ?? null,
    reviewToken: (r.review_token as string) ?? null,
    reviewRequestedAt: iso(r.review_requested_at),
  };
}

function toReview(r: Row): Review {
  return {
    id: String(r.id),
    studioSlug: r.studio_slug as string,
    orderId: (r.order_id as string) ?? null,
    guestName: r.guest_name as string,
    guestCity: r.guest_city as string,
    tripType: (r.trip_type as Review["tripType"]) ?? null,
    rating: Number(r.rating),
    title: r.title as string,
    body: r.body as string,
    stayMonth: r.stay_month as string,
    source: r.source as Review["source"],
    verified: Boolean(r.verified),
    status: r.status as Review["status"],
    featured: Boolean(r.featured),
    hostReply: (r.host_reply as string) ?? null,
    hostReplyAt: iso(r.host_reply_at),
    createdAt: iso(r.created_at)!,
  };
}

const toBlock = (r: Row): Block => ({
  id: String(r.id),
  studioSlug: r.studio_slug as string,
  checkIn: r.check_in as string,
  checkOut: r.check_out as string,
  reason: r.reason as string,
});

const toSpecial = (r: Row): SpecialRate => ({
  id: String(r.id),
  studioSlug: (r.studio_slug as string) ?? null,
  checkIn: r.check_in as string,
  checkOut: r.check_out as string,
  mode: r.mode as SpecialRate["mode"],
  value: Number(r.value),
  label: r.label as string,
  createdAt: iso(r.created_at)!,
});

const SPECIAL_COLUMNS = `id, studio_slug, check_in::text AS check_in, check_out::text AS check_out, mode, value, label, created_at`;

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
              `UPDATE bookings SET status = 'confirmed', reference = $2, payment_id = $3, confirmed_at = now(),
                 review_token = COALESCE(review_token, translate(encode(gen_random_bytes(18), 'base64'), '+/=', '-_'))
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

    async list(filter, today) {
      const where: string[] = [];
      const args: unknown[] = [];
      const arg = (v: unknown) => `$${args.push(v)}`;
      if (filter.view === "upcoming") where.push(`status = 'confirmed' AND check_out >= ${arg(today)}::date`);
      if (filter.view === "past") where.push(`status = 'confirmed' AND check_out < ${arg(today)}::date`);
      if (filter.view === "cancelled") where.push(`(status = 'cancelled' AND confirmed_at IS NOT NULL) OR status = 'refunded'`);
      if (filter.view === "pending") where.push(`status = 'pending' AND hold_expires_at > now()`);
      if (filter.view === "all") where.push(`(confirmed_at IS NOT NULL OR status = 'refunded')`);
      if (filter.q) {
        const q = arg(`%${filter.q.trim()}%`);
        where.push(`(reference ILIKE ${q} OR guest_name ILIKE ${q} OR guest_email ILIKE ${q} OR guest_phone ILIKE ${q})`);
      }
      const order = filter.view === "upcoming" || filter.view === "pending" ? "check_in ASC" : "check_in DESC";
      const rows = await sql.unsafe(
        `SELECT ${COLUMNS} FROM bookings ${where.length ? `WHERE ${where.map((w) => `(${w})`).join(" AND ")}` : ""}
         ORDER BY ${order} LIMIT ${Math.min(filter.limit ?? 200, 500)}`,
        args as never[]
      );
      return rows.map(toBooking);
    },

    async liveBetween(from, to) {
      const rows = await sql.unsafe(
        `SELECT ${COLUMNS} FROM bookings
          WHERE (status = 'confirmed' OR (status = 'pending' AND hold_expires_at > now()))
            AND check_out > $1::date AND check_in < $2::date
          ORDER BY check_in`,
        [from, to]
      );
      return rows.map(toBooking);
    },

    async cancel(orderId, info) {
      const [row] = await sql.unsafe(
        `UPDATE bookings SET status = 'cancelled', cancelled_at = now(), refund_amount = $2, refund_id = $3, cancel_reason = $4
          WHERE order_id = $1 AND status = 'confirmed' RETURNING ${COLUMNS}`,
        [orderId, info.refundAmount, info.refundId, info.reason]
      );
      if (!row) throw new Error("Only confirmed bookings can be cancelled.");
      return toBooking(row);
    },

    async listBlocks(from) {
      const rows = await sql`SELECT id, studio_slug, check_in::text AS check_in, check_out::text AS check_out, reason
                               FROM blocked_dates WHERE check_out > ${from}::date ORDER BY check_in`;
      return rows.map(toBlock);
    },

    async addBlock(b) {
      return sql.begin(async (tx) => {
        const [clash] = await tx`SELECT 1 FROM bookings
            WHERE studio_slug = ${b.studioSlug}
              AND (status = 'confirmed' OR (status = 'pending' AND hold_expires_at > now()))
              AND stay && daterange(${b.checkIn}::date, ${b.checkOut}::date, '[)') LIMIT 1`;
        if (clash) throw new StayUnavailableError();
        const [row] = await tx`INSERT INTO blocked_dates (studio_slug, check_in, check_out, reason)
            VALUES (${b.studioSlug}, ${b.checkIn}, ${b.checkOut}, ${b.reason})
            RETURNING id, studio_slug, check_in::text AS check_in, check_out::text AS check_out, reason`;
        return toBlock(row);
      });
    },

    async deleteBlock(id) {
      await sql`DELETE FROM blocked_dates WHERE id = ${Number(id)}`;
    },

    async createManualBooking(input, reference) {
      for (let attempt = 0; attempt < 5; attempt++) {
        try {
          return await sql.begin(async (tx) => {
            const [blocked] = await tx`SELECT 1 FROM blocked_dates
                     WHERE studio_slug = ${input.studioSlug}
                       AND daterange(check_in, check_out, '[)') && daterange(${input.checkIn}::date, ${input.checkOut}::date, '[)')
                     LIMIT 1`;
            if (blocked) throw new StayUnavailableError();
            // Lapsed holds stop blocking the calendar.
            await tx`UPDATE bookings SET status = 'expired'
                     WHERE status = 'pending' AND hold_expires_at < now() AND studio_slug = ${input.studioSlug}`;
            const [row] = await tx.unsafe(
              `INSERT INTO bookings (order_id, reference, studio_slug, check_in, check_out, guests, guest_name, guest_email, guest_phone,
                 special_requests, subtotal, gst, total, status, hold_expires_at, payment_provider, payment_id, payment_method,
                 confirmed_at, review_token, email_status, whatsapp_status)
               VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,'confirmed', now(), 'manual', $14, $15, now(),
                 translate(encode(gen_random_bytes(18), 'base64'), '+/=', '-_'), 'skipped', 'skipped')
               RETURNING ${COLUMNS}`,
              [
                input.orderId, reference(), input.studioSlug, input.checkIn, input.checkOut, input.guests, input.guestName,
                input.guestEmail, input.guestPhone, input.specialRequests, input.subtotal, input.gst, input.total,
                input.paymentId, input.paymentMethod,
              ]
            );
            return toBooking(row);
          });
        } catch (e) {
          if (isExclusionViolation(e)) throw new StayUnavailableError();
          if (isUniqueViolation(e) && attempt < 4) continue; // reference collision: mint another
          throw e;
        }
      }
      throw new Error("Could not allocate a booking reference.");
    },

    // ── Prices ──
    async getRates() {
      const rows = await sql`SELECT studio_slug, rate, weekend_rate FROM studio_rates`;
      const out: Record<string, RateCard> = {};
      for (const r of rows) out[r.studio_slug as string] = { rate: Number(r.rate), weekendRate: Number(r.weekend_rate) };
      return out;
    },

    async saveRates(rates) {
      const rows = Object.entries(rates).map(([studio_slug, c]) => ({ studio_slug, rate: c.rate, weekend_rate: c.weekendRate }));
      if (!rows.length) return;
      await sql`INSERT INTO studio_rates ${sql(rows)}
                ON CONFLICT (studio_slug) DO UPDATE SET rate = excluded.rate, weekend_rate = excluded.weekend_rate, updated_at = now()`;
    },

    async listSpecialRates(from) {
      const rows = await sql.unsafe(`SELECT ${SPECIAL_COLUMNS} FROM special_rates WHERE check_out > $1::date ORDER BY check_in, id`, [from]);
      return rows.map(toSpecial);
    },

    async addSpecialRate(s) {
      const [row] = await sql.unsafe(
        `INSERT INTO special_rates (studio_slug, check_in, check_out, mode, value, label) VALUES ($1, $2, $3, $4, $5, $6) RETURNING ${SPECIAL_COLUMNS}`,
        [s.studioSlug, s.checkIn, s.checkOut, s.mode, s.value, s.label]
      );
      return toSpecial(row);
    },

    async deleteSpecialRate(id) {
      if (!/^\d+$/.test(id)) return;
      await sql`DELETE FROM special_rates WHERE id = ${Number(id)}`;
    },

    // ── Reviews ──
    async getByReviewToken(token) {
      if (!/^[\w-]{16,64}$/.test(token)) return null;
      const [row] = await sql.unsafe(`SELECT ${COLUMNS} FROM bookings WHERE review_token = $1 AND status = 'confirmed'`, [token]);
      return row ? toBooking(row) : null;
    },

    async createReview(r) {
      try {
        const [row] = await sql.unsafe(
          `INSERT INTO reviews (studio_slug, order_id, guest_name, guest_city, trip_type, rating, title, body, stay_month, source, verified)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING ${REVIEW_COLUMNS}`,
          [r.studioSlug, r.orderId, r.guestName, r.guestCity, r.tripType, r.rating, r.title, r.body, r.stayMonth, r.source, r.verified]
        );
        return toReview(row);
      } catch (e) {
        if (isUniqueViolation(e)) throw new ReviewExistsError();
        throw e;
      }
    },

    async getReviewByOrder(orderId) {
      const [row] = await sql.unsafe(`SELECT ${REVIEW_COLUMNS} FROM reviews WHERE order_id = $1`, [orderId]);
      return row ? toReview(row) : null;
    },

    async listReviews({ studioSlug, limit = 50, includeHidden = false, featuredFirst = false }) {
      const args: unknown[] = [];
      const where: string[] = [];
      if (!includeHidden) where.push(`status = 'published'`);
      if (studioSlug) where.push(`studio_slug = $${args.push(studioSlug)}`);
      const order = featuredFirst ? "featured DESC, created_at DESC" : "created_at DESC";
      const rows = await sql.unsafe(
        `SELECT ${REVIEW_COLUMNS} FROM reviews ${where.length ? `WHERE ${where.join(" AND ")}` : ""} ORDER BY ${order} LIMIT ${Math.min(limit, 500)}`,
        args as never[]
      );
      return rows.map(toReview);
    },

    async reviewSummary(studioSlug) {
      const rows = studioSlug
        ? await sql`SELECT rating, count(*)::int AS n, max(created_at) AS latest FROM reviews WHERE status = 'published' AND studio_slug = ${studioSlug} GROUP BY rating`
        : await sql`SELECT rating, count(*)::int AS n, max(created_at) AS latest FROM reviews WHERE status = 'published' GROUP BY rating`;
      const distribution: ReviewSummary["distribution"] = [0, 0, 0, 0, 0];
      let latest: Date | null = null;
      for (const r of rows) {
        distribution[Number(r.rating) - 1] = r.n as number;
        const d = new Date(r.latest as string);
        if (!latest || d > latest) latest = d;
      }
      const count = distribution.reduce((a, b) => a + b, 0);
      const average = count ? distribution.reduce((s, n, i) => s + n * (i + 1), 0) / count : 0;
      return { count, average, distribution, latestAt: latest ? latest.toISOString() : null };
    },

    async setReviewStatus(id, status) {
      await sql`UPDATE reviews SET status = ${status} WHERE id = ${Number(id)}`;
    },
    async setReviewFeatured(id, featured) {
      await sql`UPDATE reviews SET featured = ${featured} WHERE id = ${Number(id)}`;
    },
    async setReviewReply(id, reply) {
      await sql`UPDATE reviews SET host_reply = ${reply}, host_reply_at = ${reply ? sql`now()` : null} WHERE id = ${Number(id)}`;
    },

    async dueReviewRequests(today, windowDays) {
      const rows = await sql.unsafe(
        `SELECT ${COLUMNS} FROM bookings b
          WHERE status = 'confirmed' AND review_requested_at IS NULL AND review_token IS NOT NULL AND guest_email <> ''
            AND check_out < $1::date AND check_out >= ($1::date - $2::int)
            AND NOT EXISTS (SELECT 1 FROM reviews r WHERE r.order_id = b.order_id)
          ORDER BY check_out LIMIT 100`,
        [today, windowDays]
      );
      return rows.map(toBooking);
    },
    async markReviewRequested(orderId) {
      await sql`UPDATE bookings SET review_requested_at = now() WHERE order_id = ${orderId}`;
    },

    async hostedStats(today) {
      const [r] = await sql`SELECT count(*)::int AS stays, coalesce(sum(check_out - check_in), 0)::int AS nights
                              FROM bookings WHERE status = 'confirmed' AND check_out < ${today}::date`;
      return { stays: r.stays as number, nights: r.nights as number };
    },
  };
}
