"use client";

import { createContext, useContext } from "react";
import { DEFAULT_PRICING, type Pricing } from "@/lib/pricing";
import { useAvailability } from "./AvailabilityContext";

const PricingContext = createContext<Pricing>(DEFAULT_PRICING);

/**
 * Prices for every client component on the public site. Pages render with the server's cached
 * copy (`initial`); the live availability feed then keeps it current while the tab stays open.
 */
export function PricingProvider({ initial, children }: { initial: Pricing; children: React.ReactNode }) {
  const { pricing } = useAvailability();
  return <PricingContext.Provider value={pricing ?? initial}>{children}</PricingContext.Provider>;
}

export const usePricing = () => useContext(PricingContext);
