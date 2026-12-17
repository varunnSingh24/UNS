"use client";

import { ArrowLeft, ArrowUpRight, BedDouble, Compass, Layers, MapPin, Maximize2, Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { RangeCalendar } from "@/components/booking/RangeCalendar";
import { StudioCard } from "@/components/home/StudioCard";
import { usePricing } from "@/components/layout/PricingContext";
import { useLenis } from "@/components/layout/SmoothScroll";
import { ClipReveal } from "@/components/motion/ClipReveal";
import { Magnetic } from "@/components/motion/Magnetic";
import { FadeUp, LineReveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/button";
import { RatingBadge } from "@/components/reviews/RatingBadge";
import { Ambient } from "@/components/ui/ambient";
import { BlurImage } from "@/components/ui/blur-image";
import { formatShort } from "@/lib/dates";
import { isSmallPhoto, photoAspect } from "@/lib/photos";
import { fromRate } from "@/lib/pricing";
import { LOCATIONS, type Studio } from "@/lib/studios";
import { cn, formatINR } from "@/lib/utils";
import { BookingCard } from "./BookingCard";
import { FloorPlan } from "./FloorPlan";
import { Lightbox } from "./Lightbox";
import { LocationGallery } from "./LocationGallery";
import { SaveHeart } from "./SaveHeart";
import { StickySplit } from "./StickySplit";
import { useStudioStay } from "./useStudioStay";

/** The chosen nights, the total and the way on to checkout. */
function StaySummary({ studio }: { studio: Studio }) {
  const stay = useStudioStay(studio);
  if (!stay.quote) return null;
  return (
    <>
      <p className="label">Your stay</p>
      <p className="mt-2 font-serif text-2xl font-light">
        {formatShort(stay.checkIn!)} – {formatShort(stay.checkOut!)} · {stay.quote.nightCount} night{stay.quote.nightCount > 1 ? "s" : ""}
      </p>
      <p className="mt-1 font-serif text-4xl font-light text-champagne">{formatINR(stay.quote.total)}</p>
      <Magnetic className="mt-6">
        <Button asChild size="lg">
          <Link href={stay.bookHref}>Book Now</Link>
        </Button>
      </Magnetic>
    </>
  );
}

function MobileBookBar({ studio, onPickDates }: { studio: Studio; onPickDates: () => void }) {
  const stay = useStudioStay(studio);
  const from = fromRate(usePricing(), studio.slug);
  return (
    <div data-mobile-bar className="glass fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-4 border-x-0 border-b-0 px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
      <div className="min-w-0">
        {stay.quote ? (
          <>
            <p className="font-serif text-2xl font-light leading-none text-champagne">{formatINR(stay.quote.total)}</p>
            <p className="mt-1 truncate text-[0.62rem] uppercase tracking-[0.16em] text-ash">
              {formatShort(stay.checkIn!)} – {formatShort(stay.checkOut!)} · incl. GST
            </p>
          </>
        ) : (
          <>
            <p className="font-serif text-2xl font-light leading-none text-champagne">{formatINR(from)}</p>
            <p className="mt-1 text-[0.62rem] uppercase tracking-[0.16em] text-ash">per night · best direct rate</p>
          </>
        )}
      </div>
      {stay.quote ? (
        <Button asChild size="md">
          <Link href={stay.bookHref}>Book Now</Link>
        </Button>
      ) : (
        <Button size="md" onClick={onPickDates}>
          Book Now
        </Button>
      )}
    </div>
  );
}

export function StudioExperience({
  studio,
  related,
  rating,
  reviewsSlot,
}: {
  studio: Studio;
  related: Studio[];
  rating?: { average: number; count: number };
  /** Server-rendered reviews section, placed before the "more at this address" block. */
  reviewsSlot?: React.ReactNode;
}) {
  const loc = LOCATIONS[studio.location];
  const [lightbox, setLightbox] = useState<number | null>(null);
  const lenis = useLenis();
  const stay = useStudioStay(studio);

  // Below the large-screen layout the heading sits above the calendar, so go to the calendar itself.
  function pickDates() {
    const wide = window.matchMedia("(min-width: 1024px)").matches;
    const target = document.getElementById(wide ? "availability" : "availability-calendar");
    const offset = wide ? -100 : -96;
    if (lenis && target) lenis.scrollTo(target, { offset });
    else if (target) window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY + offset, behavior: "smooth" });
  }

  const facts = [
    { icon: Maximize2, label: "Size", value: `${studio.sqft} sq ft` },
    { icon: Users, label: "Guests", value: `Up to ${studio.maxGuests}` },
    { icon: BedDouble, label: "Bed", value: studio.bed },
    ...(studio.view ? [{ icon: Compass, label: "View", value: studio.view }] : []),
    { icon: Layers, label: "Level", value: studio.floor },
  ];

  const lead = studio.images[0];
  const small = isSmallPhoto(lead.src);

  const backLink = (
    <Link href="/#collection" className="-my-2 inline-flex w-fit items-center gap-3 py-2 text-[0.68rem] uppercase tracking-[0.24em] text-alabaster/80 transition-colors hover:text-champagne">
      <ArrowLeft className="size-4" strokeWidth={1.25} /> All residences
    </Link>
  );

  const title = (
    <div className="lg:order-1">
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <span className="glass inline-flex items-center gap-2 px-3 py-1.5 text-[0.6rem] uppercase tracking-[0.24em]">
          <MapPin className="size-3 text-champagne" strokeWidth={1.5} /> {loc.name}
        </span>
        <span className="label">{studio.code}</span>
        {rating && (
          <a href="#reviews" className="transition-colors hover:text-champagne">
            <RatingBadge average={rating.average} count={rating.count} />
          </a>
        )}
        <SaveHeart slug={studio.slug} name={studio.name} withLabel />
      </div>
      <LineReveal as="h1" immediate delay={0.4} className="font-serif text-[clamp(2.9rem,5.4vw,5.5rem)] font-light leading-[1]" lines={[studio.name]} />
      <p className="mt-5 max-w-xl text-balance font-serif text-xl font-light italic text-champagne-soft md:text-2xl">{studio.tagline}</p>
    </div>
  );

  return (
    <article className="pb-24 md:pb-0">
      {/* Header: the whole lead photo, undimmed, with the title beside it in the glow of the room */}
      <header className="relative overflow-hidden">
        <Ambient src={lead.src} />
        <div className="container-luxe relative flex flex-col gap-8 pb-14 pt-28 lg:min-h-[92svh] lg:gap-6">
          {backLink}
          <div className={cn("grid flex-1 items-center gap-9 lg:gap-12", small ? "lg:grid-cols-[5fr_7fr]" : "lg:grid-cols-[4fr_8fr]")}>
            <div
              className="relative max-lg:-mx-[clamp(1.25rem,4vw,4rem)] lg:order-2 lg:ml-auto lg:w-full lg:max-w-[calc((100svh-12.5rem)*var(--shape))]"
              style={{ aspectRatio: photoAspect(lead.src), "--shape": photoAspect(lead.src) } as React.CSSProperties}
            >
              <ClipReveal direction="center" zoom={1.12} start="top bottom" className="h-full w-full">
                <BlurImage src={lead.src} alt={lead.alt} fill preload sizes="(min-width: 1024px) 62vw, 100vw" quality={78} className="object-cover" />
              </ClipReveal>
            </div>
            {title}
          </div>
        </div>
      </header>

      {/* Intro + key facts */}
      <section className="container-luxe py-20 md:py-28">
        <div className="grid gap-12 md:grid-cols-12">
          <FadeUp className="md:col-span-7">
            <p className="font-serif text-[clamp(1.6rem,2.8vw,2.6rem)] font-light leading-[1.25] text-alabaster/90">{studio.description}</p>
          </FadeUp>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-8 md:col-span-4 md:col-start-9 md:grid-cols-1 md:gap-y-5">
            {facts.map((f, i) => (
              <FadeUp key={f.label} delay={i * 0.06} className="flex items-start gap-4 md:border-b md:border-alabaster/10 md:pb-5">
                <f.icon className="mt-0.5 size-4 shrink-0 text-champagne" strokeWidth={1.25} />
                <div className="md:flex md:w-full md:justify-between md:gap-4">
                  <dt className="label">{f.label}</dt>
                  <dd className="mt-1 text-sm md:mt-0 md:text-right">{f.value}</dd>
                </div>
              </FadeUp>
            ))}
          </dl>
        </div>
      </section>

      {/* Sticky split: booking panel + full-bleed gallery */}
      <section className="container-luxe pb-24 md:pb-36" aria-label="Gallery and booking">
        <StickySplit
          images={studio.images}
          onOpen={setLightbox}
          renderPanel={(active) => (
            <div className="flex h-full flex-col justify-between gap-8">
              <div>
                <p className="eyebrow mb-4">The residence</p>
                <h2 className="font-serif text-4xl font-light">
                  {studio.name}
                  <span className="mt-2 block font-sans text-xs uppercase tracking-[0.22em] text-ash">
                    Photo {String(active + 1).padStart(2, "0")} — {studio.images[active]?.caption}
                  </span>
                </h2>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {studio.amenities.map((a) => (
                    <li key={a} className="border border-alabaster/15 px-3 py-1.5 text-[0.62rem] uppercase tracking-[0.18em] text-stone">
                      {a}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="hidden md:block">
                <BookingCard studio={studio} onPickDates={pickDates} />
              </div>
            </div>
          )}
        />
      </section>

      {/* Floor plan */}
      <section className="border-t border-alabaster/10 bg-obsidian-2 py-24 md:py-32">
        <div className="container-luxe">
          <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow mb-5">Floor plan</p>
              <LineReveal className="font-serif text-5xl font-light md:text-6xl" lines={["Every square foot, considered."]} />
            </div>
            <p className="label">{studio.sqft} sq ft · {studio.floor}</p>
          </div>
          <FloorPlan studio={studio} />
        </div>
      </section>

      {/* Availability */}
      <section id="availability" className="container-luxe py-24 md:py-32">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="eyebrow mb-5">Live availability</p>
            <h2 className="font-serif text-5xl font-light">Choose your nights.</h2>
            <p className="mt-5 text-base leading-relaxed text-stone">
              Struck-through dates are already reserved. Select check-in, then check-out. Your total updates instantly,
              GST included.
            </p>
            {/* Large screens only: below that the calendar comes after this column, and the total appearing here would push it down mid-tap. */}
            {stay.quote && (
              <FadeUp className="mt-10 hidden border-t border-alabaster/10 pt-8 lg:block">
                <StaySummary studio={studio} />
              </FadeUp>
            )}
            {stay.complete && !stay.available && (
              <p className="mt-8 text-sm text-danger">Some of your previously selected nights are reserved here. Pick new dates.</p>
            )}
          </div>
          <div id="availability-calendar" className="border border-alabaster/10 p-5 md:p-8 lg:col-span-8">
            <RangeCalendar slug={studio.slug} value={{ checkIn: stay.checkIn, checkOut: stay.checkOut }} onChange={stay.setRange} />
          </div>
        </div>
        {/* Tablets: the total goes under the calendar (phones have the booking card there instead). */}
        {stay.quote && (
          <div className="mt-10 hidden border-t border-alabaster/10 pt-8 md:block lg:hidden">
            <StaySummary studio={studio} />
          </div>
        )}
        <div className="mt-12 md:hidden">
          <BookingCard studio={studio} onPickDates={pickDates} />
        </div>
      </section>

      {/* Neighbourhood */}
      <section className="border-t border-alabaster/10">
        <div className="container-luxe grid gap-12 py-24 md:grid-cols-12 md:py-32">
          <div className="md:col-span-5">
            <p className="eyebrow mb-5">{loc.persona}</p>
            <h2 className="font-serif text-5xl font-light">{loc.name}</h2>
            <p className="mt-5 text-base leading-relaxed text-stone">{loc.description}</p>
            <a
              href={loc.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex items-center gap-2 text-[0.7rem] uppercase tracking-[0.22em] text-champagne"
            >
              {loc.address} <ArrowUpRight className="size-4" strokeWidth={1.25} />
            </a>
          </div>
          <ul className="md:col-span-6 md:col-start-7">
            {loc.proximity.map((p, i) => (
              <FadeUp as="li" key={p.label} delay={i * 0.06} className="flex items-baseline justify-between border-b border-alabaster/10 py-5">
                <span className="text-base">{p.label}</span>
                <span className="font-serif text-3xl font-light text-champagne">{p.time}</span>
              </FadeUp>
            ))}
          </ul>
        </div>
        <LocationGallery location={loc} />
      </section>

      {reviewsSlot}

      {/* More at this address */}
      {related.length > 0 && (
        <section className="border-t border-alabaster/10 bg-obsidian-2 py-24 md:py-32">
          <div className="container-luxe">
            <p className="eyebrow mb-5">Also at {loc.name}</p>
            <h2 className="mb-14 font-serif text-5xl font-light">Continue exploring.</h2>
            <ul className="grid gap-12 md:grid-cols-3 md:gap-8">
              {related.slice(0, 3).map((s) => (
                <li key={s.slug}>
                  <StudioCard studio={s} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <MobileBookBar studio={studio} onPickDates={pickDates} />
      <Lightbox images={studio.images} index={lightbox} onIndex={setLightbox} onClose={() => setLightbox(null)} title={studio.name} />
    </article>
  );
}
