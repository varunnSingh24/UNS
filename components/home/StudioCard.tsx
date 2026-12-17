"use client";

import { ArrowUpRight, BedDouble, Maximize2, Users } from "lucide-react";
import Link from "next/link";
import { usePricing } from "@/components/layout/PricingContext";
import { RatingBadge } from "@/components/reviews/RatingBadge";
import { SaveHeart } from "@/components/studio/SaveHeart";
import { BlurImage } from "@/components/ui/blur-image";
import { fromRate } from "@/lib/pricing";
import { LOCATIONS, type Studio } from "@/lib/studios";
import { cn, formatINR } from "@/lib/utils";

export type CardAvailability = "available" | "reserved" | "too-many-guests" | null;

export function StudioCard({
  studio,
  wide = false,
  availability = null,
  priority = false,
  rating,
}: {
  rating?: { average: number; count: number };
  studio: Studio;
  /** Spans more than half the page: fetch a larger file. */
  wide?: boolean;
  availability?: CardAvailability;
  priority?: boolean;
}) {
  const loc = LOCATIONS[studio.location];
  const muted = availability === "reserved" || availability === "too-many-guests";
  const from = fromRate(usePricing(), studio.slug);

  // The whole card is the link (its box is stretched over the card), so the heart can sit beside it as its own button.
  return (
    <article className="group relative">
      <Link
        href={`/studios/${studio.slug}`}
        data-cursor="View"
        className="absolute inset-0 z-[1] focus-visible:outline-offset-8"
        aria-label={`${studio.name}, ${loc.name}. From ${formatINR(from)} per night.`}
      />
      <div
        className="relative aspect-[4/3] overflow-hidden bg-obsidian-2"
      >
        <BlurImage
          src={studio.images[0].src}
          alt={studio.images[0].alt}
          fill
          preload={priority}
          sizes={wide ? "(min-width: 768px) 58vw, 100vw" : "(min-width: 768px) 42vw, 100vw"}
          className={cn(
            "object-cover transition-[transform,filter] duration-[1400ms] ease-luxe group-hover:scale-[1.06]",
            muted && "brightness-50 grayscale-[60%]"
          )}
        />
        {/* Second photo crossfades in on hover */}
        <BlurImage
          src={studio.images[1].src}
          alt=""
          aria-hidden
          fill
          sizes={wide ? "(min-width: 768px) 58vw, 100vw" : "(min-width: 768px) 42vw, 100vw"}
          className="object-cover opacity-0 transition-[opacity,transform] duration-[1400ms] ease-luxe group-hover:scale-[1.06] group-hover:opacity-100 max-md:hidden"
        />
        {/* Only a solid availability badge may sit on the photo, and only after a search. */}
        {availability && (
          <span
            className={cn(
              "absolute left-4 top-4 px-3 py-1.5 text-[0.6rem] font-medium uppercase tracking-[0.2em]",
              availability === "available" ? "bg-champagne text-obsidian" : "bg-obsidian text-stone"
            )}
          >
            {availability === "available" ? "Available" : availability === "reserved" ? "Reserved those dates" : `Sleeps ${studio.maxGuests}`}
          </span>
        )}
        <span className="absolute bottom-4 right-4 grid size-11 translate-y-2 place-items-center bg-champagne text-obsidian opacity-0 transition-all duration-500 ease-luxe group-hover:translate-y-0 group-hover:opacity-100 max-md:hidden">
          <ArrowUpRight className="size-4" />
        </span>
      </div>

      <div className="mt-5 flex items-start justify-between gap-6">
        <div>
          <p className="mb-2 flex items-center gap-3">
            <span className="label">{loc.short} · {studio.code.split(" · ")[1]}</span>
            {rating && <RatingBadge average={rating.average} count={rating.count} />}
          </p>
          <h3 className="font-serif text-3xl font-light leading-tight transition-colors duration-500 group-hover:text-champagne-soft md:text-[2.1rem]">
            {studio.name}
          </h3>
          <p className="mt-2 text-sm text-stone">{studio.tags.slice(0, 2).join(" · ")}</p>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-ash">
            <li className="flex items-center gap-1.5"><Maximize2 className="size-3" strokeWidth={1.25} /> {studio.sqft} sq ft</li>
            <li className="flex items-center gap-1.5"><Users className="size-3" strokeWidth={1.25} /> Up to {studio.maxGuests}</li>
            <li className="flex items-center gap-1.5"><BedDouble className="size-3" strokeWidth={1.25} /> {studio.bed}</li>
          </ul>
        </div>
        <div className="flex shrink-0 flex-col items-end text-right">
          {/* Off the photo (photos stay clean), level with the location line, and above the card's link. */}
          <SaveHeart slug={studio.slug} name={studio.name} className="relative z-[2] -mr-2.5 -mt-3 mb-0.5" />
          <p className="label mb-1">From</p>
          <p className="font-serif text-2xl font-light text-champagne">{formatINR(from)}</p>
          <p className="text-[0.65rem] uppercase tracking-[0.18em] text-ash">per night</p>
        </div>
      </div>
    </article>
  );
}
