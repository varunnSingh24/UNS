"use client";

import { ArrowRight } from "lucide-react";
import { useLenis } from "@/components/layout/SmoothScroll";
import { useSearch } from "@/components/layout/SearchContext";
import { ClipReveal } from "@/components/motion/ClipReveal";
import { FadeUp, LineReveal } from "@/components/motion/Reveal";
import { BlurImage } from "@/components/ui/blur-image";
import { LOCATIONS, studiosByLocation, type LocationId } from "@/lib/studios";

const ORDER: LocationId[] = ["lodha-belmondo", "vishal-nagar"];

export function DualLocation() {
  const { setSearch } = useSearch();
  const lenis = useLenis();

  function explore(id: LocationId) {
    setSearch({ location: id });
    const target = document.getElementById("collection");
    if (lenis && target) lenis.scrollTo(target, { offset: -40 });
    else target?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <section id="locations" className="relative py-24 md:py-36" aria-labelledby="locations-title">
      <div className="container-luxe mb-14 grid gap-8 md:mb-20 md:grid-cols-12 md:items-end">
        <div className="md:col-span-7">
          <p className="eyebrow mb-6">01 — Two addresses</p>
          <LineReveal
              id="locations-title"
            className="font-serif text-headline font-light"
            lines={["One sanctuary.", <span key="b" className="serif-italic text-champagne">One city hub.</span>]}
          />
        </div>
        <FadeUp className="text-base leading-relaxed text-stone md:col-span-4 md:col-start-9">
          Choose the pace of your stay. A resort township of fairways and river light, or a quiet lane minutes from
          Pune&rsquo;s technology corridor.
        </FadeUp>
      </div>

      <div className="container-luxe grid gap-x-8 gap-y-20 md:grid-cols-2 lg:gap-x-12">
        {ORDER.map((id) => {
          const loc = LOCATIONS[id];
          const count = studiosByLocation(id).length;
          return (
            <article key={id} onClick={() => explore(id)} data-cursor="Explore" className="group flex cursor-pointer flex-col">
              <ClipReveal className="aspect-[4/3] w-full max-md:-mx-[clamp(1.25rem,4vw,4rem)] max-md:w-auto">
                <BlurImage
                  src={loc.cover}
                  alt={loc.coverAlt}
                  fill
                  sizes="(min-width: 768px) 48vw, 100vw"
                  className="object-cover transition-transform duration-[1600ms] ease-luxe group-hover:scale-[1.03]"
                />
              </ClipReveal>

              <div className="mt-7 flex items-center justify-between gap-6">
                <span className="eyebrow">{loc.persona}</span>
                <span className="label text-right">{id === "lodha-belmondo" ? "West Pune" : "Near Baner"}</span>
              </div>
              <h3 className="mt-4 font-serif text-[clamp(2.75rem,5vw,4.5rem)] font-light leading-none transition-colors duration-500 group-hover:text-champagne-soft">{loc.name}</h3>
              <p className="mt-4 font-serif text-xl font-light italic text-champagne-soft md:text-2xl">{loc.headline}</p>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-stone">{loc.description}</p>
              <ul className="mb-8 mt-6 grid gap-x-8 gap-y-3 border-t border-alabaster/10 pt-6 sm:grid-cols-2">
                {loc.proximity.map((p) => (
                  <li key={p.label} className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="text-stone">{p.label}</span>
                    <span className="shrink-0 font-medium tracking-wider text-champagne">{p.time}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  explore(id);
                }}
                className="mt-auto inline-flex w-fit items-center gap-3 py-2 text-[0.7rem] font-medium uppercase tracking-[0.24em] text-alabaster"
              >
                <span className="relative">
                  View {count} studios
                  <span className="absolute inset-x-0 -bottom-1 h-px bg-champagne" />
                </span>
                <ArrowRight className="size-4 text-champagne transition-transform duration-500 group-hover:translate-x-1.5" strokeWidth={1.25} />
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
