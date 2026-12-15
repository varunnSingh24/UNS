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

## Reservations desk (`/admin`)

A password-protected dashboard for your team:

- **Overview:** in-house tonight, occupancy for the next 30 nights, bookings and revenue this month, a five-week calendar across all nine studios, and today's arrivals and departures.
- **Bookings:** search by reference, name, email or phone. Tabs for upcoming, paying now, past and cancelled.
- **Add a booking:** for guests who book by phone, WhatsApp or in person. Records the guest, dates, amount and how they paid (UPI, cash, bank transfer, card, pay at check-in), closes the nights on the website, counts in revenue, and can send the same WhatsApp and email confirmation online guests get.
- **Prices:** each studio's Sunday–Thursday and Friday–Saturday price, plus special prices for chosen dates (a set nightly price, or the normal price up or down by a percentage) for one studio or all of them. Changes show on the website and in checkout straight away; a three-week preview shows what every night costs. Studios never priced here use the starter prices in `lib/studios.ts`. If a price changes while a guest is checking out, they're shown the new total before paying.
- **Booking detail:** guest details and stay timeline, with one-tap WhatsApp or email to the guest and a button to resend the confirmation. **Cancel & refund** suggests the amount owed under the cancellation policy (you can change it), issues the refund through Razorpay, reopens the nights on the website and emails the guest.
- **Blocked dates:** close nights kept for maintenance or personal use. You can't block nights a guest has already booked.

Set `ADMIN_PASSWORD` to enable it in production. In development the password is `urbannova-demo`.

## Reviews (real social proof)

Reviews are always real. Nothing on the live site is invented, and no sample reviews exist outside local demo mode.

- **How reviews arrive.** The day after check-out, a daily job (`/api/cron/review-requests`, scheduled in `vercel.json`) emails each guest a private link to `/review/<token>`. From **Admin → Reviews** you can also email an invitation yourself, or send the same link on WhatsApp with one tap.
- **What guests see.** Reviews are tied to a paid, completed booking, so they carry a "Verified stay" badge. They publish immediately and unedited, and you can reply to each one in your own voice.
- **Your existing reviews.** Add real Airbnb / Google / Booking.com reviews from **Admin → Reviews → Add a real review from elsewhere**. They're labelled with their source and never marked "verified".
- **Where they show.** Homepage "Guest stories", the star rating on studio cards and pages, and `aggregateRating` in Google structured data. An overall rating appears only once there are 3 reviews. With none yet, the site says so honestly.
- **Please don't** hide critical reviews just because they're critical: hide only abuse or spam.
- **Meet your hosts.** Add your real team (name, role, photo, a note) to `lib/team.ts` and a "Your hosts" section appears. It stays hidden while the list is empty.

## Launch checklist

- [ ] **Database:** create a Postgres database (Neon, Supabase or Vercel Postgres all work), set `DATABASE_URL`, and run `npm run db:migrate`.
- [ ] **Razorpay:** set the live keys, enable automatic capture, add the webhook (`payment.captured`) and set `RAZORPAY_WEBHOOK_SECRET`. Razorpay reviews `/legal/*` and `/contact` during activation.
- [ ] **Resend:** verify your sending domain, then set `RESEND_API_KEY`, `EMAIL_FROM` and `BOOKINGS_NOTIFY_EMAIL`.
- [ ] **WhatsApp:** get the utility template approved, then set the `WHATSAPP_*` variables.
- [ ] **Admin:** set a long `ADMIN_PASSWORD`, sign in at `/admin`, and bookmark it.
- [ ] **Reviews:** add `CRON_SECRET` (any long random string), optionally `NEXT_PUBLIC_GOOGLE_REVIEW_URL`, and add your real team to `lib/team.ts`.
- [ ] **Business details:** set `NEXT_PUBLIC_SITE_URL`, the concierge number and email, legal name, registered address and GSTIN.
- [ ] **Legal review:** have a lawyer check `/legal/terms`, `/legal/privacy` and `/legal/cancellation`.
- [ ] **Content:** confirm rates, sizes, guest counts, beds and amenities for each studio in `lib/studios.ts`.
- [ ] **Photos:** real photographs live in `photos/<place>/`. To replace one, save the original under the same name (ideally 2000px or wider) and run `npm run photos`. Most Vishal Nagar originals are only 480px wide; larger files automatically switch those pages to the full-screen layout. The Meridian and The Ardent still need bedroom, kitchen and bath photos.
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
db/schema.sql               Bookings, blocked dates, reviews and prices, with the no-overlap constraint
lib/store/                  Postgres store (production) and in-memory store (demo)
app/admin/                  Reservations desk: overview, bookings, add a booking, cancel & refund, prices, blocked dates
lib/admin/                  Admin session (signed cookie) and server actions
lib/                        Studio data, pricing, availability, Zod schemas, notification senders
components/motion/          ClipReveal, Parallax, LineReveal/FadeUp, Magnetic
```

Motion respects `prefers-reduced-motion`. Lenis is disabled in that case, and on touch devices scrolling stays native.
