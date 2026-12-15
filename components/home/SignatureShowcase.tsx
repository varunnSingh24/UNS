"use client";

import { ArrowRight, MapPin } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePricing } from "@/components/layout/PricingContext";
import { Magnetic } from "@/components/motion/Magnetic";
import { LineReveal } from "@/components/motion/Reveal";
import { StickySplit } from "@/components/studio/StickySplit";
import { Button } from "@/components/ui/button";
import { fromRate } from "@/lib/pricing";
import { getStudio, LOCATIONS, type Studio } from "@/lib/studios";
import { formatINR } from "@/lib/utils";

const FEATURED = ["the-horizon-loft", "nova-apex-06"].map((s) => getStudio(s)!) as Studio[];

function Panel({ studio, active, index }: { studio: Studio; active: number; index: number }) {
  const from = fromRate(usePricing(), studio.slug);
  const loc = LOCATIONS[studio.location];
  return (
    <div className="flex h-full flex-col justify-between gap-10">
      <div>
        <div className="mb-8 flex items-center gap-4">
          <span className="font-serif text-6xl font-light leading-none text-champagne/40">0{index + 1}</span>
          <span className="glass inline-flex items-center gap-2 px-3 py-1.5 text-[0.6rem] uppercase tracking-[0.24em]">
            <MapPin className="size-3 text-champagne" strokeWidth={1.5} /> {loc.name}
          </span>
        </div>
        <p className="label mb-3">{studio.code} · Signature residence</p>
        <h3 className="font-serif text-5xl font-light leading-[0.95] md:text-6xl xl:text-7xl">{studio.name}</h3>
        <p className="mt-6 max-w-md text-base leading-relaxed text-stone">{studio.description}</p>
      </div>

      <div>
        <div className="mb-6 h-6 overflow-hidden" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.p
              key={active}
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "-100%" }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="font-serif text-lg italic text-champagne-soft"
            >
              {studio.images[active]?.caption}
            </motion.p>
          </AnimatePresence>
        </div>
        <ul className="grid grid-cols-2 gap-x-6 gap-y-3 border-y border-alabaster/10 py-6">
          {studio.amenities.map((a) => (
            <li key={a} className="flex items-center gap-3 text-sm text-stone">
              <span className="size-1 bg-champagne" /> {a}
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-6">
          <div>
            <p className="label">From</p>
            <p className="font-serif text-3xl font-light text-champagne">
              {formatINR(from)} <span className="text-sm text-ash">/ night</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild variant="outline" size="md">
              <Link href={`/studios/${studio.slug}`}>
                Explore <ArrowRight strokeWidth={1.25} />
              </Link>
            </Button>
            <Magnetic>
              <Button asChild size="md">
                <Link href={`/book/${studio.slug}`}>Book Now</Link>
              </Button>
            </Magnetic>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SignatureShowcase() {
  return (
    <section className="relative border-t border-alabaster/10 bg-obsidian-2 py-24 md:py-36" aria-labelledby="signature-title">
      <div className="container-luxe">
        <div className="mb-16 md:mb-24">
          <p className="eyebrow mb-6">03 — Signature residences</p>
          <LineReveal
              id="signature-title"
            className="font-serif text-headline font-light"
            lines={["Walk through", <span key="b" className="serif-italic text-champagne">before you arrive.</span>]}
          />
        </div>
        <div className="space-y-28 md:space-y-40">
          {FEATURED.map((studio, i) => (
            <StickySplit
              key={studio.slug}
              images={studio.images}
              reverse={i % 2 === 1}
              renderPanel={(active) => <Panel studio={studio} active={active} index={i} />}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
