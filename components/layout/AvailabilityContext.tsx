"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { isNightOccupied, isRangeFree, nextOccupiedNight, type Occupancy } from "@/lib/availability";

type Ctx = {
  /** false until the first response arrives */
  ready: boolean;
  isNightBooked: (slug: string, date: string) => boolean;
  isRangeAvailable: (slug: string, checkIn: string, checkOut: string) => boolean;
  nextBookedNight: (slug: string, from: string, horizon?: number) => string | null;
  refresh: () => Promise<void>;
};

const AvailabilityContext = createContext<Ctx | null>(null);

/** Live occupancy for all studios, fetched once and refreshed when the tab regains focus. */
export function AvailabilityProvider({ children }: { children: React.ReactNode }) {
  const [occ, setOcc] = useState<Occupancy | null>(null);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/availability", { cache: "no-store" });
      if (res.ok) setOcc((await res.json()).occupancy);
    } catch {}
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial fetch of live inventory
    refresh();
    const onFocus = () => document.visibilityState === "visible" && refresh();
    document.addEventListener("visibilitychange", onFocus);
    return () => document.removeEventListener("visibilitychange", onFocus);
  }, [refresh]);

  const value = useMemo<Ctx>(
    () => ({
      ready: occ !== null,
      isNightBooked: (slug, date) => isNightOccupied(occ, slug, date),
      isRangeAvailable: (slug, a, b) => isRangeFree(occ, slug, a, b),
      nextBookedNight: (slug, from, horizon) => nextOccupiedNight(occ, slug, from, horizon),
      refresh,
    }),
    [occ, refresh]
  );
  return <AvailabilityContext.Provider value={value}>{children}</AvailabilityContext.Provider>;
}

export function useAvailability() {
  const ctx = useContext(AvailabilityContext);
  if (!ctx) throw new Error("useAvailability must be used inside AvailabilityProvider");
  return ctx;
}
