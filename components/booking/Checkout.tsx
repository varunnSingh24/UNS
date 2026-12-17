"use client";

import { ArrowLeft, ArrowRight, Check, Lock, MessageCircle, Minus, Plus, ShieldCheck } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { useAvailability } from "@/components/layout/AvailabilityContext";
import { usePricing } from "@/components/layout/PricingContext";
import { useSearch } from "@/components/layout/SearchContext";
import { useLenis } from "@/components/layout/SmoothScroll";
import { Magnetic } from "@/components/motion/Magnetic";
import { BlurImage } from "@/components/ui/blur-image";
import { Button } from "@/components/ui/button";
import { ProgressButton } from "@/components/ui/progress-button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { guestDetailsSchema, type ConfirmResponse, type GuestDetailsInput } from "@/lib/booking-schema";
import { formatLong, formatShort, isValidISODate } from "@/lib/dates";
import { whatsappLink } from "@/lib/site";
import { quoteStay } from "@/lib/pricing";
import { LOCATIONS, type Studio } from "@/lib/studios";
import { cn, formatINR } from "@/lib/utils";
import { Confirmation } from "./Confirmation";
import { payWithRazorpay, type OrderResponse } from "./payment";
import { QuoteBreakdown } from "./QuoteBreakdown";
import { RangeCalendar, type Range } from "./RangeCalendar";

const STEPS = ["Your stay", "Guest details", "Payment"] as const;
const COUNTRY_CODES = [
  { code: "+91", label: "IN +91" },
  { code: "+971", label: "AE +971" },
  { code: "+1", label: "US +1" },
  { code: "+44", label: "UK +44" },
  { code: "+65", label: "SG +65" },
  { code: "+61", label: "AU +61" },
];

type FieldErrors = Partial<Record<keyof GuestDetailsInput, string>>;

const ease = [0.22, 1, 0.36, 1] as const;
// Steps swap quickly: a short fade out, then the next step settles in.
const stepMotion = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.3, ease } },
  exit: { opacity: 0, transition: { duration: 0.12 } },
} as const;

/**
 * The step's buttons. It stays pinned to the bottom of the screen until the guest reaches it, so the next
 * action is always in view. On phones it runs edge to edge and the back button shrinks to an arrow.
 */
function ActionBar({
  back,
  total,
  children,
}: {
  back?: { label: string; onClick: () => void; disabled?: boolean };
  /** Shown beside the buttons from small tablets up; phones carry it on the button itself. */
  total?: number | null;
  children: React.ReactNode;
}) {
  return (
    <div className="sticky bottom-0 z-30 -mx-[clamp(1.25rem,4vw,4rem)] mt-8 flex items-center gap-3 border-t border-alabaster/10 bg-obsidian/95 px-[clamp(1.25rem,4vw,4rem)] pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl sm:mx-0 sm:px-0 sm:py-5">
      {back && (
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={back.onClick}
          disabled={back.disabled}
          aria-label={`Back to ${back.label.toLowerCase()}`}
          className="w-14 shrink-0 px-0 sm:w-auto sm:px-9"
        >
          <ArrowLeft strokeWidth={1.25} /> <span className="hidden sm:inline">{back.label}</span>
        </Button>
      )}
      {children}
      {total != null && (
        <p className="ml-auto hidden text-right sm:block">
          <span className="label block">Total, incl. GST</span>
          <span className="font-serif text-2xl font-light leading-tight text-champagne">{formatINR(total)}</span>
        </p>
      )}
    </div>
  );
}

export function Checkout({ studio }: { studio: Studio }) {
  const params = useSearchParams();
  const { setSearch } = useSearch();
  const loc = LOCATIONS[studio.location];

  const [range, setRange] = useState<Range>(() => {
    const ci = params.get("checkIn");
    const co = params.get("checkOut");
    return ci && co && isValidISODate(ci) && isValidISODate(co) ? { checkIn: ci, checkOut: co } : { checkIn: null, checkOut: null };
  });
  const [guests, setGuests] = useState(() => Math.min(studio.maxGuests, Math.max(1, Number(params.get("guests")) || 2)));
  const [step, setStep] = useState(() => (range.checkIn && range.checkOut ? 1 : 0));
  const [guest, setGuest] = useState<GuestDetailsInput>({
    fullName: "",
    email: "",
    countryCode: "+91",
    whatsapp: "",
    specialRequests: "",
    consent: false as unknown as true,
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [busy, setBusy] = useState(false);
  const [mockOrder, setMockOrder] = useState<OrderResponse | null>(null);
  const [result, setResult] = useState<ConfirmResponse | null>(null);
  const { ready, isRangeAvailable, refresh: refreshAvailability } = useAvailability();
  // The order (and 15-minute hold) opened by this checkout, if any.
  const [held, setHeld] = useState<{ orderId: string; key: string } | null>(null);
  const stayKey = `${range.checkIn}|${range.checkOut}|${guests}`;

  // No dates in the URL: fall back to the guest's last search on this tab.
  useEffect(() => {
    if (range.checkIn) return;
    try {
      const saved = JSON.parse(sessionStorage.getItem("uns:search") ?? "null");
      if (saved?.checkIn && saved?.checkOut && isRangeAvailable(studio.slug, saved.checkIn, saved.checkOut)) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrating from browser-only storage
        setRange({ checkIn: saved.checkIn, checkOut: saved.checkOut });
        if (saved.guests) setGuests(Math.min(studio.maxGuests, saved.guests));
      }
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Bring the step header back into view whenever the step changes.
  const lenis = useLenis();
  const progress = useRef<HTMLOListElement>(null);
  const firstStep = useRef(true);
  useEffect(() => {
    if (firstStep.current) {
      firstStep.current = false;
      return;
    }
    const el = progress.current;
    if (!el || el.getBoundingClientRect().top > 80) return;
    if (lenis) lenis.scrollTo(el, { offset: -110 });
    else el.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [step, lenis]);

  // Keep the site-wide search in step with what the guest picks here.
  useEffect(() => {
    setSearch({ checkIn: range.checkIn, checkOut: range.checkOut, guests });
  }, [range, guests, setSearch]);

  const complete = Boolean(range.checkIn && range.checkOut);
  // Our own hold shows up as occupied in live availability, so it counts as free for us.
  const available = complete && (held?.key === stayKey || isRangeAvailable(studio.slug, range.checkIn!, range.checkOut!));
  const pricing = usePricing();
  const quote = useMemo(() => (available ? quoteStay(pricing, studio.slug, range.checkIn!, range.checkOut!) : null), [available, pricing, studio.slug, range]);

  // A saved or shared link can carry nights that have since been taken: go back to the calendar and say so.
  useEffect(() => {
    if (!ready || !complete || available || step === 0 || busy || result) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reacting to live availability
    setStep(0);
    toast.error("Those nights are no longer free", { description: "Please choose new dates to continue." });
  }, [ready, complete, available, step, busy, result]);

  function update<K extends keyof GuestDetailsInput>(key: K, value: GuestDetailsInput[K]) {
    setGuest((g) => ({ ...g, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  }

  function validateGuest() {
    const parsed = guestDetailsSchema.safeParse(guest);
    if (parsed.success) {
      setErrors({});
      return parsed.data;
    }
    const next: FieldErrors = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof GuestDetailsInput;
      next[key] ??= issue.message;
    }
    setErrors(next);
    // Bring the first problem to the middle of the screen, clear of the pinned buttons, so its message is seen.
    const field = document.getElementById(`field-${Object.keys(next)[0]}`);
    if (field) {
      field.focus({ preventScroll: true });
      const offset = -Math.round(window.innerHeight / 3);
      if (lenis) lenis.scrollTo(field, { offset });
      else window.scrollTo({ top: field.getBoundingClientRect().top + window.scrollY + offset, behavior: "smooth" });
    }
    return null;
  }

  async function confirm(payment: { provider: "razorpay" | "mock"; orderId: string; paymentId: string; signature?: string }) {
    const details = guestDetailsSchema.parse(guest);
    const res = await fetch("/api/bookings/confirm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payment),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? "We couldn't confirm your booking.");
    const booking = data as ConfirmResponse;
    setResult(booking);
    setHeld(null);
    refreshAvailability();
    window.scrollTo({ top: 0 });

    toast.success(`Booking confirmed · ${booking.reference}`, { description: `${booking.studioName}, ${formatShort(booking.checkIn)} – ${formatShort(booking.checkOut)}` });
    const label = { sent: "sent", mocked: "previewed (test mode)", failed: "couldn't be sent" } as const;
    setTimeout(() => {
      const e = booking.notifications.email.status;
      (e === "failed" ? toast.error : toast)(`Email confirmation ${label[e]}`, { description: details.email });
    }, 700);
    setTimeout(() => {
      const w = booking.notifications.whatsapp.status;
      (w === "failed" ? toast.error : toast)(`WhatsApp confirmation ${label[w]}`, { description: `${details.countryCode} ${details.whatsapp}` });
    }, 1400);
  }

  async function pay() {
    const details = validateGuest();
    if (!details || !quote) {
      if (!details) setStep(1);
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/bookings/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stay: { studioSlug: studio.slug, checkIn: range.checkIn, checkOut: range.checkOut, guests },
          guest: details,
          releaseOrderId: held?.orderId,
          expectedTotal: quote.total,
        }),
      });
      const order = await res.json();
      if (!res.ok) {
        if (res.status === 503) {
          const note = `Hello, I'd like to book ${studio.name} from ${formatShort(range.checkIn!)} to ${formatShort(range.checkOut!)} for ${guests}.`;
          toast.error("Online booking is unavailable right now", {
            description: "Our concierge can reserve this stay for you on WhatsApp.",
            action: { label: "WhatsApp", onClick: () => window.open(whatsappLink(note), "_blank", "noopener") },
            duration: 12000,
          });
          return;
        }
        if (res.status === 409 && order.code === "price_changed") {
          // The price was updated since this page loaded: show the new total and let the guest decide.
          await refreshAvailability();
          toast("The price for these nights has just changed", { description: order.error, duration: 10000 });
          return;
        }
        if (res.status === 409) {
          setHeld(null);
          refreshAvailability();
          setStep(0);
        }
        throw new Error(order.error ?? "Could not start payment.");
      }
      setHeld({ orderId: order.orderId, key: stayKey });

      if (order.mode === "mock") {
        setMockOrder(order);
        return;
      }
      const paid = await payWithRazorpay(order, {
        description: `${studio.name} · ${formatShort(range.checkIn!)}–${formatShort(range.checkOut!)}`,
        name: details.fullName,
        email: details.email,
        contact: `${details.countryCode}${details.whatsapp}`,
      });
      await confirm({ provider: "razorpay", ...paid });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Something went wrong.";
      if (message !== "dismissed") toast.error("Payment not completed", { description: message });
    } finally {
      setBusy(false);
    }
  }

  async function completeMock() {
    if (!mockOrder) return;
    setBusy(true);
    try {
      await new Promise((r) => setTimeout(r, 1200));
      await confirm({ provider: "mock", orderId: mockOrder.orderId, paymentId: `pay_test_${Math.random().toString(36).slice(2, 12)}` });
      setMockOrder(null);
    } catch (err) {
      toast.error("Booking not confirmed", { description: err instanceof Error ? err.message : "Please try again." });
    } finally {
      setBusy(false);
    }
  }

  if (result) return <Confirmation booking={result} studio={studio} guestEmail={guest.email} />;

  const input =
    "w-full border-0 border-b border-alabaster/20 bg-transparent px-0 py-3 text-base text-alabaster placeholder:text-ash/60 transition-colors focus:border-champagne focus:outline-none focus:ring-0 aria-[invalid=true]:border-danger";

  const guestsLabel = `${guests} guest${guests > 1 ? "s" : ""}`;
  const guestPicker = (className: string) => (
    <div className={cn("items-center justify-between gap-5", className)}>
      <div>
        <p className="label">Guests</p>
        <p className="mt-1 text-xs text-stone">Up to {studio.maxGuests} here</p>
      </div>
      <div className="flex items-center gap-4">
        <button type="button" aria-label="Fewer guests" onClick={() => setGuests((g) => Math.max(1, g - 1))} className="grid size-9 place-items-center border border-alabaster/15 hover:border-champagne hover:text-champagne">
          <Minus className="size-3.5" />
        </button>
        <span className="w-4 text-center font-serif text-2xl" aria-live="polite">{guests}</span>
        <button type="button" aria-label="More guests" onClick={() => setGuests((g) => Math.min(studio.maxGuests, g + 1))} className="grid size-9 place-items-center border border-alabaster/15 hover:border-champagne hover:text-champagne">
          <Plus className="size-3.5" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="container-luxe pb-24 pt-24 md:pt-28">
      <Link
        href={`/studios/${studio.slug}`}
        className="mb-3 inline-flex items-center gap-3 py-2 text-[0.68rem] uppercase tracking-[0.24em] text-stone transition-colors hover:text-champagne"
      >
        <ArrowLeft className="size-4" strokeWidth={1.25} /> Back to {studio.name}
      </Link>
      <h1 className="sr-only">Reserve {studio.name}</h1>

      <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        {/* Steps */}
        <div className="lg:col-span-7">
          {/* Phones and tablets: the stay at a glance, since the full summary sits below the form. */}
          <div className="mb-5 flex items-center gap-4 border border-alabaster/10 bg-obsidian-2 p-3 lg:hidden">
            <div className="relative size-14 shrink-0 overflow-hidden">
              <BlurImage src={studio.images[0].src} alt="" fill sizes="56px" className="object-cover" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-serif text-lg font-light leading-tight">{studio.name}</p>
              <p className="mt-1 truncate text-xs text-stone">
                {complete ? `${formatShort(range.checkIn!)} – ${formatShort(range.checkOut!)}` : "Choose your dates"} · {guestsLabel}
              </p>
            </div>
            {quote && (
              <p className="shrink-0 text-right">
                <span className="block font-serif text-xl font-light leading-none text-champagne">{formatINR(quote.total)}</span>
                <span className="mt-1 block text-[0.58rem] uppercase tracking-[0.16em] text-ash">incl. GST</span>
              </p>
            )}
          </div>

          <ol ref={progress} className="flex border-y border-alabaster/10" aria-label="Checkout progress">
            {STEPS.map((label, i) => (
              <li key={label} className={cn(i === step ? "flex-1" : "shrink-0 pr-6 sm:flex-1 sm:pr-0")}>
                <button
                  type="button"
                  disabled={i > step || busy}
                  onClick={() => setStep(i)}
                  aria-current={i === step ? "step" : undefined}
                  className={cn(
                    "relative flex w-full items-center gap-3 py-4 text-left text-[0.64rem] uppercase tracking-[0.2em] transition-colors",
                    i === step ? "text-alabaster" : i < step ? "text-champagne hover:text-champagne-soft" : "text-ash"
                  )}
                >
                  <span className={cn("grid size-6 shrink-0 place-items-center border text-[0.6rem]", i < step ? "border-champagne bg-champagne text-obsidian" : i === step ? "border-alabaster" : "border-alabaster/20")}>
                    {i < step ? <Check className="size-3" /> : i + 1}
                  </span>
                  <span className={cn(i !== step && "hidden sm:inline")}>{label}</span>
                  {i === step && <motion.span layoutId="step-line" className="absolute inset-x-0 -bottom-px h-px bg-champagne" />}
                </button>
              </li>
            ))}
          </ol>

          <div className="mt-7 md:mt-8">
            <AnimatePresence mode="wait">
              {step === 0 && (
                <motion.section key="stay" {...stepMotion}>
                  {/* Guests sits beside the heading from tablets up, so the pinned buttons never cover it; phones keep it under the calendar. */}
                  <div className="mb-5 flex items-end justify-between gap-6 md:mb-6">
                    <h2 className="font-serif text-2xl font-light md:text-3xl">When will you stay?</h2>
                    {guestPicker("hidden sm:flex")}
                  </div>
                  <div className="border border-alabaster/10 p-4 md:p-6">
                    <RangeCalendar slug={studio.slug} value={range} onChange={setRange} />
                  </div>
                  {guestPicker("mt-6 flex sm:hidden")}
                  {complete && !available && <p className="mt-4 text-sm text-danger">Part of that stay is already reserved. Please choose different dates.</p>}
                  <ActionBar total={quote?.total}>
                    <Button size="lg" className="flex-1 px-5 sm:flex-none sm:px-9" disabled={!quote} onClick={() => setStep(1)}>
                      <span className="sm:hidden">{quote ? `Continue · ${formatINR(quote.total)}` : "Choose your dates"}</span>
                      <span className="hidden sm:inline">Continue to guest details</span>
                      <ArrowRight strokeWidth={1.25} />
                    </Button>
                  </ActionBar>
                </motion.section>
              )}

              {step === 1 && (
                <motion.form
                  key="guest"
                  noValidate
                  {...stepMotion}
                  // Keep a field the guest is sent to (an error, or the keyboard's next) clear of the nav and the pinned buttons.
                  className="[&_input]:scroll-mt-28 [&_input]:scroll-mb-32 [&_textarea]:scroll-mt-28 [&_textarea]:scroll-mb-32"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (validateGuest()) setStep(2);
                  }}
                >
                  <h2 className="mb-1.5 font-serif text-2xl font-light md:text-3xl">Who&rsquo;s checking in?</h2>
                  <p className="mb-7 text-sm text-stone">Your confirmation and arrival PIN are sent to this email and WhatsApp number.</p>
                  <div className="grid gap-6 md:grid-cols-2 md:gap-x-8">
                    <div className="md:col-span-2">
                      <label htmlFor="field-fullName" className="label">Full name</label>
                      <input id="field-fullName" autoComplete="name" className={input} value={guest.fullName} onChange={(e) => update("fullName", e.target.value)} aria-invalid={!!errors.fullName} aria-describedby="err-fullName" placeholder="As on your ID" />
                      {errors.fullName && <p id="err-fullName" className="mt-2 text-xs text-danger">{errors.fullName}</p>}
                    </div>
                    <div>
                      <label htmlFor="field-email" className="label">Email</label>
                      <input id="field-email" type="email" autoComplete="email" inputMode="email" className={input} value={guest.email} onChange={(e) => update("email", e.target.value)} aria-invalid={!!errors.email} aria-describedby="err-email" placeholder="you@company.com" />
                      {errors.email && <p id="err-email" className="mt-2 text-xs text-danger">{errors.email}</p>}
                    </div>
                    <div>
                      <label htmlFor="field-whatsapp" className="label">WhatsApp number</label>
                      <div className="flex gap-3">
                        <select aria-label="Country code" className={cn(input, "w-28 shrink-0 cursor-pointer")} value={guest.countryCode} onChange={(e) => update("countryCode", e.target.value)}>
                          {COUNTRY_CODES.map((c) => (
                            <option key={c.code} value={c.code} className="bg-obsidian">{c.label}</option>
                          ))}
                        </select>
                        <input id="field-whatsapp" type="tel" autoComplete="tel-national" inputMode="tel" className={input} value={guest.whatsapp} onChange={(e) => update("whatsapp", e.target.value)} aria-invalid={!!errors.whatsapp} aria-describedby="err-whatsapp" placeholder="98765 43210" />
                      </div>
                      {errors.whatsapp && <p id="err-whatsapp" className="mt-2 text-xs text-danger">{errors.whatsapp}</p>}
                    </div>
                    <div className="md:col-span-2">
                      <label htmlFor="field-specialRequests" className="label">Special requests <span className="normal-case tracking-normal text-ash/70">(optional)</span></label>
                      <textarea id="field-specialRequests" rows={2}className={cn(input, "resize-none")} value={guest.specialRequests} onChange={(e) => update("specialRequests", e.target.value)} aria-invalid={!!errors.specialRequests} placeholder="Early check-in, airport transfer, a cot, dietary notes for the welcome hamper…" />
                      {errors.specialRequests && <p className="mt-2 text-xs text-danger">{errors.specialRequests}</p>}
                    </div>
                    <div className="md:col-span-2">
                      <label className="flex cursor-pointer items-start gap-3 text-sm text-stone">
                        <input id="field-consent" type="checkbox" checked={Boolean(guest.consent)} onChange={(e) => update("consent", e.target.checked as true)} className="mt-0.5 size-4 shrink-0 accent-[#C8A97E]" aria-invalid={!!errors.consent} />
                        <span>
                          I agree to the{" "}
                          <Link href="/legal/terms" target="_blank" className="text-champagne underline-offset-4 hover:underline">terms of stay</Link> and{" "}
                          <Link href="/legal/cancellation" target="_blank" className="text-champagne underline-offset-4 hover:underline">cancellation policy</Link>: check-in from 2 PM with a valid photo ID, no parties, and free cancellation up to 72 hours before arrival.
                        </span>
                      </label>
                      {errors.consent && <p className="mt-2 text-xs text-danger">{errors.consent}</p>}
                    </div>
                  </div>
                  <ActionBar back={{ label: "Dates", onClick: () => setStep(0) }} total={quote?.total}>
                    <Button type="submit" size="lg" className="flex-1 px-5 sm:flex-none sm:px-9">
                      <span className="sm:hidden">{quote ? `Continue · ${formatINR(quote.total)}` : "Continue"}</span>
                      <span className="hidden sm:inline">Continue to payment</span>
                      <ArrowRight strokeWidth={1.25} />
                    </Button>
                  </ActionBar>
                </motion.form>
              )}

              {step === 2 && quote && (
                <motion.section key="pay" {...stepMotion}>
                  <h2 className="mb-5 font-serif text-2xl font-light md:mb-6 md:text-3xl">Review &amp; pay</h2>
                  <dl className="grid gap-x-8 gap-y-5 border-y border-alabaster/10 py-6 sm:grid-cols-2">
                    {[
                      ["Guest", guest.fullName],
                      ["Contact", `${guest.email} · ${guest.countryCode} ${guest.whatsapp}`],
                      ["Check-in", `${formatLong(range.checkIn!)}, from 2:00 PM`],
                      ["Check-out", `${formatLong(range.checkOut!)}, by 11:00 AM`],
                      ["Guests", `${guestsLabel}, ${quote.nightCount} night${quote.nightCount > 1 ? "s" : ""}`],
                    ].map(([k, v]) => (
                      <div key={k}>
                        <dt className="label">{k}</dt>
                        <dd className="mt-1.5 break-words text-sm">{v}</dd>
                      </div>
                    ))}
                    {guest.specialRequests && (
                      <div className="sm:col-span-2">
                        <dt className="label">Requests</dt>
                        <dd className="mt-1.5 text-sm text-stone">{guest.specialRequests}</dd>
                      </div>
                    )}
                  </dl>

                  <div className="mt-6 flex items-start gap-4 border border-alabaster/10 bg-obsidian-2 p-5">
                    <ShieldCheck className="mt-0.5 size-5 shrink-0 text-champagne" strokeWidth={1.25} />
                    <p className="text-sm leading-relaxed text-stone">
                      Payments are processed by Razorpay over 256-bit encryption: UPI, cards, net banking and wallets. Your
                      booking is confirmed the instant payment succeeds, by email and WhatsApp.
                    </p>
                  </div>

                  <ActionBar back={{ label: "Details", onClick: () => setStep(1), disabled: busy }}>
                    <Magnetic strength={0.15} className="flex-1 sm:flex-none">
                      <ProgressButton size="lg" onClick={pay} pending={busy} pendingLabel="Opening secure checkout…" expected={2.2} className="w-full px-5 sm:min-w-64 sm:px-9">
                        <Lock strokeWidth={1.5} /> Pay {formatINR(quote.total)} securely
                      </ProgressButton>
                    </Magnetic>
                  </ActionBar>
                </motion.section>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Sticky summary */}
        <aside className="lg:col-span-5" aria-label="Booking summary">
          <div className="border border-alabaster/10 bg-obsidian-2 lg:sticky lg:top-28">
            <div className="relative aspect-[4/3]">
              <BlurImage src={studio.images[0].src} alt={studio.images[0].alt} fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
            </div>
            <div className="p-6 md:p-8">
              <p className="label">{studio.code} · {loc.name}</p>
              <p className="mt-2 font-serif text-3xl font-light">{studio.name}</p>
              <div className="mt-6 grid grid-cols-3 border-y border-alabaster/10 py-4 text-sm">
                <div>
                  <p className="label">In</p>
                  <p className="mt-1">{range.checkIn ? formatShort(range.checkIn) : "—"}</p>
                </div>
                <div>
                  <p className="label">Out</p>
                  <p className="mt-1">{range.checkOut ? formatShort(range.checkOut) : "—"}</p>
                </div>
                <div>
                  <p className="label">Guests</p>
                  <p className="mt-1">{guests}</p>
                </div>
              </div>
              {quote ? (
                <QuoteBreakdown quote={quote} className="mt-6" compact />
              ) : (
                <p className="mt-6 text-sm text-ash">Choose your dates to see an all-inclusive total.</p>
              )}
              <ul className="mt-8 space-y-2.5 text-xs text-stone">
                {["Best rate, guaranteed when you book direct", "Instant confirmation on email and WhatsApp", "Free cancellation up to 72 hours before arrival"].map((t) => (
                  <li key={t} className="flex items-center gap-2.5">
                    <Check className="size-3.5 text-champagne" /> {t}
                  </li>
                ))}
              </ul>
              {/* The floating concierge button is hidden here so it never covers the form; this takes its place. */}
              <a
                href={whatsappLink(
                  `Hello, I'm booking ${studio.name}${complete ? ` for ${formatShort(range.checkIn!)} – ${formatShort(range.checkOut!)}` : ""} and have a question.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 flex items-center gap-2 border-t border-alabaster/10 pt-5 text-xs text-stone transition-colors hover:text-champagne"
              >
                <MessageCircle className="size-3.5" strokeWidth={1.5} /> Questions? Ask the concierge
              </a>
            </div>
          </div>
        </aside>
      </div>

      {/* Test-mode payment: shown only when Razorpay keys are not configured */}
      <Dialog open={!!mockOrder} onOpenChange={(o) => !o && !busy && setMockOrder(null)}>
        <DialogContent hideClose={busy}>
          <p className="eyebrow mb-4">Test mode</p>
          <DialogTitle className="font-serif text-3xl font-light">Simulated payment</DialogTitle>
          <DialogDescription className="mt-3 text-sm leading-relaxed text-stone">
            Razorpay keys aren&rsquo;t configured, so no money moves and no card is needed. Completing this runs the real
            confirmation pipeline: booking reference, email and WhatsApp.
          </DialogDescription>
          <div className="mt-6 flex items-baseline justify-between border-y border-alabaster/10 py-5">
            <span className="label">Amount</span>
            <span className="font-serif text-3xl font-light text-champagne">{mockOrder && formatINR(mockOrder.amount / 100)}</span>
          </div>
          <p className="mt-3 font-mono text-[0.65rem] text-ash">{mockOrder?.orderId}</p>
          <ProgressButton size="lg" className="mt-6 w-full" onClick={completeMock} pending={busy} pendingLabel="Confirming your stay…" expected={1.6}>
            Complete test payment
          </ProgressButton>
        </DialogContent>
      </Dialog>
    </div>
  );
}
