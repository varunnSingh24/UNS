"use client";

import { useMemo } from "react";
import { useSearch } from "@/components/layout/SearchContext";
import { useAvailability } from "@/components/layout/AvailabilityContext";
import { usePricing } from "@/components/layout/PricingContext";
import { quoteStay } from "@/lib/pricing";
import type { Studio } from "@/lib/studios";

/** The guest's chosen stay for one studio, shared with the site-wide search. */
export function useStudioStay(studio: Studio) {
  const { search, setSearch } = useSearch();
  const { isRangeAvailable } = useAvailability();
  const pricing = usePricing();
  const { checkIn, checkOut } = search;
  const guests = Math.min(search.guests, studio.maxGuests);
  const complete = Boolean(checkIn && checkOut);
  const available = complete ? isRangeAvailable(studio.slug, checkIn!, checkOut!) : true;
  const quote = useMemo(
    () => (complete && available ? quoteStay(pricing, studio.slug, checkIn!, checkOut!) : null),
    [complete, available, pricing, studio.slug, checkIn, checkOut]
  );

  const bookHref = complete && available ? `/book/${studio.slug}?checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}` : `/book/${studio.slug}`;

  return {
    checkIn,
    checkOut,
    guests,
    complete,
    available,
    quote,
    bookHref,
    setRange: (r: { checkIn: string | null; checkOut: string | null }) => setSearch(r),
    setGuests: (g: number) => setSearch({ guests: Math.max(1, Math.min(studio.maxGuests, g)) }),
  };
}
