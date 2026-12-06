# Urban Nova Stays

Direct-booking site for nine studio residences in Pune: a scroll-driven property showcase plus a checkout that sends booking confirmations by email and WhatsApp.

**Stack:** Next.js 16 (App Router, Cache Components), TypeScript, Tailwind CSS v4, shadcn/ui-style primitives on Radix, GSAP ScrollTrigger + Lenis (scroll-linked motion), Motion (micro-interactions), Zod, Resend, WhatsApp Business Cloud API, Razorpay.

## Run it

```bash
npm install
cp .env.example .env.local   # optional: everything works in test mode without keys
npm run dev                  # http://localhost:3000
```

In development the site runs in **demo mode**: simulated inventory, in-memory bookings and a test payment step. The full flow works end to end with no keys, and the confirmation screen previews the exact email and WhatsApp message the guest would get. Set `DATABASE_URL` locally to use a real database instead.

## How booking works

1. **Hold.** At "Pay", `/api/bookings/order` re-prices the stay on the server, opens a Razorpay order for exactly that amount, and holds the nights for 15 minutes.
2. **Pay.** The guest pays in Razorpay Checkout (UPI, cards, net banking).
3. **Confirm.** `/api/bookings/confirm` verifies the payment signature, issues a `UNS-YYYY-XXXX` reference, and sends the email and WhatsApp confirmations, plus an internal alert to `BOOKINGS_NOTIFY_EMAIL`.
4. **Webhook backup.** `/api/webhooks/razorpay` runs the same confirmation if the guest's browser never comes back. Confirmation is idempotent, so guests are never messaged twice.
5. **Double-booking is impossible.** A Postgres exclusion constraint rejects overlapping live bookings. If a payment lands after its hold expired and someone else took the nights, the guest is refunded automatically and you're alerted.

To block dates sold elsewhere (Airbnb, maintenance), insert a row into `blocked_dates`; there's an example in `db/schema.sql`.

## Launch checklist

- [ ] **Database:** create a Postgres database (Neon, Supabase or Vercel Postgres all work), set `DATABASE_URL`, and run `npm run db:migrate`.
- [ ] **Razorpay:** set the live keys, enable automatic capture, add the webhook (`payment.captured`) and set `RAZORPAY_WEBHOOK_SECRET`. Razorpay reviews `/legal/*` and `/contact` during activation.
- [ ] **Resend:** verify your sending domain, then set `RESEND_API_KEY`, `EMAIL_FROM` and `BOOKINGS_NOTIFY_EMAIL`.
- [ ] **WhatsApp:** get the utility template approved, then set the `WHATSAPP_*` variables.
- [ ] **Business details:** set `NEXT_PUBLIC_SITE_URL`, the concierge number and email, legal name, registered address and GSTIN.
- [ ] **Legal review:** have a lawyer check `/legal/terms`, `/legal/privacy` and `/legal/cancellation`.
- [ ] **Content:** replace the placeholder content (search the code for `PLACEHOLDER`): testimonials, rating, rates, studio copy and photography. After changing photos, run `npm run blur`.
- [ ] **GST:** confirm the slabs in `lib/pricing.ts` with your accountant.
- [ ] **Test run:** make one real booking on live keys, refund it from the Razorpay dashboard, and check that the email, WhatsApp and ops alert all arrived.

In production, the site refuses to take bookings until both the database and Razorpay are configured. Guests are pointed to the WhatsApp concierge instead, so no booking is ever lost silently.

## Map

```
app/
  page.tsx                  Home: hero + quick booking, locations, collection, signature showcase, experience, trust
  studios/[slug]/page.tsx   Studio detail: gallery, lightbox, floor plan, live calendar, sticky booking card
  book/[slug]/page.tsx      Checkout: stay → guest details → payment → confirmation
  api/availability          Live occupied nights for every studio
  api/bookings/order        Re-prices, holds the nights, opens a Razorpay (or test) order
  api/bookings/confirm      Verifies payment, confirms once, sends email + WhatsApp + ops alert
  api/webhooks/razorpay     Same confirmation, server-to-server
  legal/*, contact          Terms, cancellation & refunds, privacy, contact
db/schema.sql               Bookings + blocked dates, with the no-overlap constraint
lib/store/                  Postgres store (production) and in-memory store (demo)
lib/                        Studio data, pricing, availability, Zod schemas, notification senders
components/motion/          ClipReveal, Parallax, LineReveal/FadeUp, Magnetic
```

Motion respects `prefers-reduced-motion`. Lenis is disabled in that case, and on touch devices scrolling stays native.
