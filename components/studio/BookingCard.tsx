"use client";

import { CalendarDays, MessageCircle, Minus, Plus } from "lucide-react";
import Link from "next/link";
import { QuoteBreakdown } from "@/components/booking/QuoteBreakdown";
import { usePricing } from "@/components/layout/PricingContext";
import { Magnetic } from "@/components/motion/Magnetic";
import { Button } from "@/components/ui/button";
import { formatShort } from "@/lib/dates";
import { fromRate } from "@/lib/pricing";
import type { Studio } from "@/lib/studios";
import { whatsappLink } from "@/lib/site";
import { formatINR } from "@/lib/utils";
import { useStudioStay } from "./useStudioStay";

/** Sticky booking summary: dates, guests, live total and the reserve CTA. */
export function BookingCard({ studio, onPickDates }: { studio: Studio; onPickDates: () => void }) {
  const stay = useStudioStay(studio);
  const from = fromRate(usePricing(), studio.slug);

  return (
    <div className="border border-alabaster/10 bg-obsidian/70 p-6 backdrop-blur-xl md:p-7">
      <div className="mb-5 flex items-baseline justify-between">
        <p className="font-serif text-3xl font-light text-champagne">
          {formatINR(from)} <span className="font-sans text-xs tracking-[0.18em] text-ash uppercase">/ night</span>
        </p>
        <span className="text-[0.62rem] uppercase tracking-[0.2em] text-ash">Best direct rate</span>
      </div>

      <div className="grid grid-cols-[1fr_auto] border border-alabaster/15">
        <button type="button" onClick={onPickDates} className="px-4 py-3 text-left transition-colors hover:bg-alabaster/[0.04]">
          <span className="label flex items-center gap-2">
            <CalendarDays className="size-3" strokeWidth={1.25} /> Dates
          </span>
          <span className="mt-1 block text-sm">
            {stay.checkIn ? formatShort(stay.checkIn) : "Check-in"} — {stay.checkOut ? formatShort(stay.checkOut) : "Check-out"}
          </span>
        </button>
        <div className="border-l border-alabaster/15 px-4 py-3">
          <span className="label">Guests</span>
          <span className="mt-1 flex items-center gap-1 text-sm">
            <button type="button" aria-label="Fewer guests" onClick={() => stay.setGuests(stay.guests - 1)} className="-my-1.5 grid size-8 place-items-center text-stone hover:text-champagne">
              <Minus className="size-3" />
            </button>
            <span aria-live="polite">{stay.guests}</span>
            <button type="button" aria-label="More guests" onClick={() => stay.setGuests(stay.guests + 1)} className="-my-1.5 grid size-8 place-items-center text-stone hover:text-champagne">
              <Plus className="size-3" />
            </button>
          </span>
        </div>
      </div>

      {stay.complete && !stay.available && (
        <p className="mt-4 text-sm text-danger">This studio is reserved on some of those nights. Choose new dates in the calendar.</p>
      )}

      {stay.quote ? <QuoteBreakdown quote={stay.quote} className="mt-6" compact /> : <p className="mt-5 text-sm text-ash">Select your dates for a full, all-inclusive total.</p>}

      <Magnetic className="mt-6 w-full" strength={0.12}>
        {stay.quote ? (
          <Button asChild size="lg" className="w-full">
            <Link href={stay.bookHref}>Book Now</Link>
          </Button>
        ) : (
          <Button size="lg" className="w-full" onClick={onPickDates}>
            Check Availability
          </Button>
        )}
      </Magnetic>
      <p className="mt-3 text-center text-[0.65rem] uppercase tracking-[0.18em] text-ash">Instant confirmation · No hidden fees</p>
      <a
        href={whatsappLink(`Hello, I have a question about ${studio.name}${stay.complete ? ` for ${formatShort(stay.checkIn!)} – ${formatShort(stay.checkOut!)}` : ""}.`)}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 flex items-center justify-center gap-2 border-t border-alabaster/10 pt-4 text-xs text-stone transition-colors hover:text-champagne"
      >
        <MessageCircle className="size-3.5" strokeWidth={1.5} /> Questions about {studio.name}? Ask the concierge
      </a>
    </div>
  );
}
