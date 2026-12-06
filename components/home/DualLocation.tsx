"use client";

import { ArrowRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { useLenis } from "@/components/layout/SmoothScroll";
import { useSearch } from "@/components/layout/SearchContext";
import { FadeUp, LineReveal } from "@/components/motion/Reveal";
import { BlurImage } from "@/components/ui/blur-image";
import { LOCATIONS, studiosByLocation, type LocationId } from "@/lib/studios";
import { cn } from "@/lib/utils";

const ORDER: LocationId[] = ["lodha-belmondo", "vishal-nagar"];

export function DualLocation() {
  const [active, setActive] = useState<LocationId | null>(null);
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

      <div className="flex h-auto flex-col gap-2 px-2 md:h-[82vh] md:min-h-[620px] md:flex-row md:px-[clamp(1.25rem,4vw,4rem)]">
        {ORDER.map((id, i) => {
          const loc = LOCATIONS[id];
          const count = studiosByLocation(id).length;
          const isActive = active === id;
          const dimmed = active !== null && !isActive;
          return (
            <motion.article
              key={id}
              layout
              onMouseEnter={() => setActive(id)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(id)}
              onClick={() => explore(id)}
              data-cursor="Explore"
              transition={{ layout: { duration: 0.9, ease: [0.22, 1, 0.36, 1] } }}
              className={cn(
                "group relative h-[78vh] min-h-[540px] overflow-hidden md:h-auto",
                isActive ? "md:flex-[1.65]" : "md:flex-1"
              )}
            >
              <BlurImage
                src={loc.cover}
                alt={loc.coverAlt}
                fill
                sizes="(min-width: 768px) 62vw, 100vw"
                className={cn(
                  "object-cover transition-[transform,filter] duration-[1600ms] ease-luxe",
                  isActive ? "scale-105" : "scale-100",
                  dimmed && "brightness-[0.55] grayscale-[40%]"
                )}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/30 to-obsidian/10" />

              <div className="absolute inset-x-0 top-0 flex items-start justify-between p-6 md:p-10">
                <span className="eyebrow">{loc.persona}</span>
                <span className="font-serif text-6xl font-light leading-none text-alabaster/15 md:text-8xl">0{i + 1}</span>
              </div>

              <div className="absolute inset-x-0 bottom-0 p-6 md:p-10">
                <p className="label mb-3">
                  {count} studio{count > 1 ? "s" : ""} · {id === "lodha-belmondo" ? "Expressway, West Pune" : "Pimple Nilakh, near Baner"}
                </p>
                <h3 className="font-serif text-5xl font-light leading-none md:text-7xl">{loc.name}</h3>
                <p className="mt-4 max-w-md font-serif text-xl font-light italic text-champagne-soft">{loc.headline}</p>

                <AnimatePresence initial={false}>
                  {(isActive || active === null) && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <p className={cn("mt-5 max-w-lg text-sm leading-relaxed text-stone", !isActive && "md:hidden")}>{loc.description}</p>
                      <ul className={cn("mt-6 grid max-w-lg grid-cols-2 gap-x-6 gap-y-3 border-t border-alabaster/15 pt-5", !isActive && "md:hidden")}>
                        {loc.proximity.map((p) => (
                          <li key={p.label} className="flex items-baseline justify-between gap-3 text-xs">
                            <span className="text-stone">{p.label}</span>
                            <span className="font-medium tracking-wider text-champagne">{p.time}</span>
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>

                <button
                  type="button"
                  onClick={() => explore(id)}
                  className="mt-8 inline-flex items-center gap-3 text-[0.7rem] font-medium uppercase tracking-[0.24em] text-alabaster"
                >
                  <span className="relative">
                    View {count} studios
                    <span className="absolute inset-x-0 -bottom-1 h-px bg-champagne" />
                  </span>
                  <ArrowRight className="size-4 text-champagne transition-transform duration-500 group-hover:translate-x-1.5" strokeWidth={1.25} />
                </button>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
