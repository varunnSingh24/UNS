# Urban Nova Stays

Direct-booking site for nine studio residences in Pune: a scroll-driven property showcase plus a checkout that sends booking confirmations by email and WhatsApp.

**Stack:** Next.js 16 (App Router, Cache Components), TypeScript, Tailwind CSS v4, shadcn/ui-style primitives on Radix, GSAP ScrollTrigger + Lenis (scroll-linked motion), Motion (micro-interactions), Zod, Resend, WhatsApp Business Cloud API, Razorpay.

## Run it

```bash
npm install
cp .env.example .env.local   # optional: everything works in test mode without keys
npm run dev                  # http://localhost:3000
```

With no keys set, the whole booking flow still runs end to end. Payment is simulated, a real `UNS-2026-XXXX` reference is generated, and the confirmation screen lets you preview the exact email and WhatsApp message the guest would get. Both are also logged to the server console.

## Going live

| Integration | Env vars | Notes |
|---|---|---|
| Razorpay | `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | The server creates the order, verifies the HMAC signature and re-checks the amount against Razorpay before confirming. Once keys are set, mock payments are rejected. |
| Resend | `RESEND_API_KEY`, `EMAIL_FROM` | `EMAIL_FROM` must use a domain you have verified in Resend. The template is in `lib/notify/email.ts`. |
| WhatsApp Cloud API | `WHATSAPP_API_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_TEMPLATE_NAME` | Business-initiated messages need an **approved utility template**. Its variables are documented in `lib/notify/whatsapp.ts`. Without a template, the code sends free-form text, which only delivers inside a 24-hour customer window. |
| Concierge | `NEXT_PUBLIC_CONCIERGE_WHATSAPP`, `NEXT_PUBLIC_CONCIERGE_EMAIL` | Used for every WhatsApp and email link on the site. |

## Before launch

- **Inventory is simulated.** `lib/availability.ts` generates booked nights deterministically. Replace `isNightBooked` with a lookup against your PMS or channel manager, and persist bookings in `app/api/bookings/confirm/route.ts` (see the `TODO(production)`).
- **Placeholder content:** testimonials, the 4.9 rating, rates, square footage, studio copy, house policies (72-hour free cancellation, rate match) and the concierge number. Search the code for `PLACEHOLDER`.
- **GST:** `lib/pricing.ts` applies 5% to nights up to ₹7,500 and 18% above that. Confirm with your accountant.
- **Photography:** Unsplash placeholders. Swap the URLs in `lib/studios.ts`, then run `npm run blur` to regenerate the blur-up placeholders.

## Map

```
app/
  page.tsx                  Home: hero + quick booking, locations, collection, signature showcase, experience, trust
  studios/[slug]/page.tsx   Studio detail: gallery, lightbox, floor plan, live calendar, sticky booking card
  book/[slug]/page.tsx      Checkout: stay → guest details → payment → confirmation
  api/bookings/order        Re-prices the stay on the server, opens a Razorpay (or mock) order
  api/bookings/confirm      Verifies payment, issues the reference, sends email and WhatsApp in parallel
lib/                        Studio data, pricing, availability, Zod schemas, notification senders
components/motion/          ClipReveal, Parallax, LineReveal/FadeUp, Magnetic
```

Motion respects `prefers-reduced-motion`. Lenis is disabled in that case, and on touch devices scrolling stays native.
