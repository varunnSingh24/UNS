import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { todayInIndia } from "./booking-server";
import { addDays } from "./dates";
import { DEFAULT_PRICING, type Pricing } from "./pricing";
import { getStore, NotConfiguredError } from "./store";

/**
 * Current prices straight from the database: the ones a guest is charged. Studios never
 * priced in the admin use the defaults in lib/studios.ts. With `strict`, a database error
 * is thrown rather than falling back, so nobody is ever charged a stale default.
 */
export async function loadPricing({ strict = false } = {}): Promise<Pricing> {
  try {
    const store = getStore();
    const [rates, specials] = await Promise.all([store.getRates(), store.listSpecialRates(addDays(todayInIndia(), -1))]);
    return { rates: { ...DEFAULT_PRICING.rates, ...rates }, specials };
  } catch (err) {
    if (err instanceof NotConfiguredError) return DEFAULT_PRICING;
    if (strict) throw err;
    console.error("[prices] could not load, showing defaults", err);
    return DEFAULT_PRICING;
  }
}

/**
 * Prices for public pages, cached. Refreshes within minutes, and immediately when prices
 * are saved in the admin (see updateTag("prices") in the price actions).
 */
export async function getPricing(): Promise<Pricing> {
  "use cache";
  cacheTag("prices");
  cacheLife("minutes");
  return loadPricing();
}
