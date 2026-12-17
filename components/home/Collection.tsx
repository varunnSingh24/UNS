"use client";

import { X } from "lucide-react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useState } from "react";
import { useAvailability } from "@/components/layout/AvailabilityContext";
import { useSearch, type LocationFilter } from "@/components/layout/SearchContext";
import { FadeUp, LineReveal } from "@/components/motion/Reveal";
import { pillSpring } from "@/components/ui/pill-group";
import { useSaved } from "@/hooks/use-saved";
import { formatShort } from "@/lib/dates";
import { STUDIOS, studiosByLocation } from "@/lib/studios";
import { cn } from "@/lib/utils";
import { StudioCard, type CardAvailability } from "./StudioCard";

type Tab = LocationFilter | "saved";
const TABS: { id: Tab; label: string }[] = [
  { id: "all", label: `All ${STUDIOS.length} Studios` },
  { id: "lodha-belmondo", label: `Lodha Belmondo (${studiosByLocation("lodha-belmondo").length})` },
  { id: "vishal-nagar", label: `Vishal Nagar (${studiosByLocation("vishal-nagar").length})` },
];

// Editorial rhythm on a 12-column grid. The wide frames land on the studios with the largest photographs.
const FRAME = {
  wide: { span: "md:col-span-7", wide: true },
  wideLow: { span: "md:col-span-7 md:pt-20", wide: true },
  half: { span: "md:col-span-5", wide: false },
  halfLow: { span: "md:col-span-5 md:pt-28", wide: false },
  third: { span: "md:col-span-4", wide: false },
  thirdLow: { span: "md:col-span-4 md:pt-16", wide: false },
};
const RHYTHM: Record<Tab, (typeof FRAME)[keyof typeof FRAME][]> = {
  all: [FRAME.wide, FRAME.halfLow, FRAME.third, FRAME.thirdLow, FRAME.third, FRAME.wide, FRAME.halfLow, FRAME.half, FRAME.wideLow],
  "lodha-belmondo": [FRAME.third, FRAME.thirdLow, FRAME.third],
  "vishal-nagar": [FRAME.third, FRAME.thirdLow, FRAME.third],
  saved: [FRAME.third, FRAME.thirdLow, FRAME.third],
};

export function Collection({ ratings = {} }: { ratings?: Record<string, { average: number; count: number }> }) {
  const { search, setSearch, searched } = useSearch();
  const { ready, isRangeAvailable } = useAvailability();
  const { saved } = useSaved();
  // The "Saved" tab only exists while something is saved; emptying the shortlist falls back to the location.
  const [savedTab, setSavedTab] = useState(false);
  // Choosing a location in the search bar above means "show me that location".
  const [lastLocation, setLastLocation] = useState(search.location);
  if (lastLocation !== search.location) {
    setLastLocation(search.location);
    setSavedTab(false);
  }
  if (savedTab && saved.length === 0) setSavedTab(false);
  const showSaved = savedTab && saved.length > 0;
  const tab: Tab = showSaved ? "saved" : search.location;
  const tabs = saved.length ? [...TABS, { id: "saved" as const, label: `Saved (${saved.length})` }] : TABS;
  const filtered = STUDIOS.filter((s) => (showSaved ? saved.includes(s.slug) : search.location === "all" || s.location === search.location));
  const hasDates = ready && searched && search.checkIn && search.checkOut;

  function availability(slug: string, maxGuests: number): CardAvailability {
    if (!hasDates) return null;
    if (maxGuests < search.guests) return "too-many-guests";
    return isRangeAvailable(slug, search.checkIn!, search.checkOut!) ? "available" : "reserved";
  }

  // Available residences first when the guest has searched.
  const ordered = hasDates
    ? [...filtered].sort((a, b) => Number(availability(b.slug, b.maxGuests) === "available") - Number(availability(a.slug, a.maxGuests) === "available"))
    : filtered;

  return (
    <section id="collection" className="relative py-24 md:py-36" aria-labelledby="collection-title">
      <div className="container-luxe">
        <div className="mb-12 grid gap-8 md:mb-16 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <p className="eyebrow mb-6">02 — The collection</p>
            <LineReveal
              id="collection-title"
              className="font-serif text-headline font-light"
              lines={["Nine studios.", <span key="b" className="serif-italic text-champagne">No two alike.</span>]}
            />
          </div>
          <FadeUp className="text-base leading-relaxed text-stone md:col-span-4 md:col-start-9">
            Each residence is individually designed, privately serviced and bookable direct at our best rate. Select a
            studio to explore its rooms, floor plan and live availability.
          </FadeUp>
        </div>

        <LayoutGroup>
          <div className="sticky top-[76px] z-30 -mx-[clamp(1.25rem,4vw,4rem)] mb-12 flex flex-col gap-4 border-y border-alabaster/10 bg-obsidian/85 px-[clamp(1.25rem,4vw,4rem)] py-3 backdrop-blur-xl md:flex-row md:items-center md:justify-between">
            <div role="tablist" aria-label="Filter by location" className="no-scrollbar -mx-1 flex overflow-x-auto">
              {tabs.map((t) => {
                const selected = tab === t.id;
                return (
                  <button
                    key={t.id}
                    role="tab"
                    aria-selected={selected}
                    onClick={() => {
                      setSavedTab(t.id === "saved");
                      if (t.id !== "saved") setSearch({ location: t.id });
                    }}
                    className={cn(
                      "relative shrink-0 px-4 py-3 text-[0.68rem] font-medium uppercase tracking-[0.22em] transition-colors duration-300",
                      selected ? "text-obsidian" : "text-stone hover:text-alabaster"
                    )}
                  >
                    {selected && (
                      <motion.span layoutId="tab-pill" className="absolute inset-0 bg-champagne" transition={pillSpring} />
                    )}
                    <span className="relative">{t.label}</span>
                  </button>
                );
              })}
            </div>
            {hasDates && (
              <div className="flex items-center gap-3 text-xs text-stone">
                <span className="label">Showing</span>
                <span className="text-alabaster">
                  {formatShort(search.checkIn!)} – {formatShort(search.checkOut!)} · {search.guests} guest{search.guests > 1 ? "s" : ""}
                </span>
                <button
                  type="button"
                  onClick={() => setSearch({ checkIn: null, checkOut: null })}
                  className="grid size-7 place-items-center border border-alabaster/15 transition-colors hover:border-champagne hover:text-champagne"
                  aria-label="Clear dates"
                >
                  <X className="size-3" />
                </button>
              </div>
            )}
          </div>

          <motion.ul layout className="grid gap-x-8 gap-y-16 md:grid-cols-12 md:gap-y-24">
            <AnimatePresence mode="popLayout">
              {ordered.map((studio, i) => {
                const r = RHYTHM[tab][i % RHYTHM[tab].length];
                return (
                  <motion.li
                    key={studio.slug}
                    layout
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: Math.min(i, 4) * 0.05 }}
                    className={r.span}
                  >
                    <StudioCard studio={studio} wide={r.wide} availability={availability(studio.slug, studio.maxGuests)} rating={ratings[studio.slug]} />
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </motion.ul>
        </LayoutGroup>
      </div>
    </section>
  );
}
