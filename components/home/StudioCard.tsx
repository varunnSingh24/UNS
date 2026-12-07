"use client";

import { ArrowUpRight, BedDouble, Maximize2, Users } from "lucide-react";
import Link from "next/link";
import { RatingBadge } from "@/components/reviews/RatingBadge";
import { BlurImage } from "@/components/ui/blur-image";
import { LOCATIONS, type Studio } from "@/lib/studios";
import { cn, formatINR } from "@/lib/utils";

export type CardAvailability = "available" | "reserved" | "too-many-guests" | null;

export function StudioCard({
  studio,
  aspect = "portrait",
  availability = null,
  priority = false,
  rating,
}: {
  rating?: { average: number; count: number };
  studio: Studio;
  aspect?: "portrait" | "landscape";
  availability?: CardAvailability;
  priority?: boolean;
}) {
  const loc = LOCATIONS[studio.location];
  const muted = availability === "reserved" || availability === "too-many-guests";

  return (
    <Link href={`/studios/${studio.slug}`} data-cursor="View" className="group block focus-visible:outline-offset-8" aria-label={`${studio.name}, ${loc.name}. From ${formatINR(studio.rate)} per night.`}>
      <div
        className={cn(
          "relative overflow-hidden bg-obsidian-2",
          aspect === "portrait" ? "aspect-[4/5]" : "aspect-[4/5] md:aspect-[16/11]"
        )}
      >
        <BlurImage
          src={studio.images[0].src}
          alt={studio.images[0].alt}
          fill
          preload={priority}
          sizes={aspect === "portrait" ? "(min-width: 768px) 34vw, 100vw" : "(min-width: 768px) 58vw, 100vw"}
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
          sizes={aspect === "portrait" ? "(min-width: 768px) 34vw, 100vw" : "(min-width: 768px) 58vw, 100vw"}
          className="object-cover opacity-0 transition-[opacity,transform] duration-[1400ms] ease-luxe group-hover:scale-[1.06] group-hover:opacity-100 max-md:hidden"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-transparent to-obsidian/30" />

        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-5">
          <span className="glass px-3 py-1.5 text-[0.6rem] font-medium uppercase tracking-[0.24em] text-alabaster">{loc.short}</span>
          {availability === "available" && (
            <span className="bg-champagne px-3 py-1.5 text-[0.6rem] font-medium uppercase tracking-[0.2em] text-obsidian">Available</span>
          )}
          {availability === "reserved" && (
            <span className="glass px-3 py-1.5 text-[0.6rem] font-medium uppercase tracking-[0.2em] text-stone">Reserved those dates</span>
          )}
          {availability === "too-many-guests" && (
            <span className="glass px-3 py-1.5 text-[0.6rem] font-medium uppercase tracking-[0.2em] text-stone">Sleeps {studio.maxGuests}</span>
          )}
        </div>

        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 md:p-6">
          <div className="flex flex-wrap gap-2">
            {studio.tags.slice(0, 2).map((t) => (
              <span key={t} className="border border-alabaster/20 px-2.5 py-1 text-[0.6rem] uppercase tracking-[0.18em] text-alabaster/85">
                {t}
              </span>
            ))}
          </div>
          <span className="grid size-11 shrink-0 translate-y-2 place-items-center bg-champagne text-obsidian opacity-0 transition-all duration-500 ease-luxe group-hover:translate-y-0 group-hover:opacity-100 max-md:hidden">
            <ArrowUpRight className="size-4" />
          </span>
        </div>
      </div>

      <div className="mt-5 flex items-start justify-between gap-6">
        <div>
          <p className="mb-2 flex items-center gap-3">
            <span className="label">{studio.code}</span>
            {rating && <RatingBadge average={rating.average} count={rating.count} />}
          </p>
          <h3 className="font-serif text-3xl font-light leading-tight transition-colors duration-500 group-hover:text-champagne-soft md:text-[2.1rem]">
            {studio.name}
          </h3>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-ash">
            <li className="flex items-center gap-1.5"><Maximize2 className="size-3" strokeWidth={1.25} /> {studio.sqft} sq ft</li>
            <li className="flex items-center gap-1.5"><Users className="size-3" strokeWidth={1.25} /> Up to {studio.maxGuests}</li>
            <li className="flex items-center gap-1.5"><BedDouble className="size-3" strokeWidth={1.25} /> {studio.bed}</li>
          </ul>
        </div>
        <div className="shrink-0 text-right">
          <p className="label mb-1">From</p>
          <p className="font-serif text-2xl font-light text-champagne">{formatINR(studio.rate)}</p>
          <p className="text-[0.65rem] uppercase tracking-[0.18em] text-ash">per night</p>
        </div>
      </div>
    </Link>
  );
}
