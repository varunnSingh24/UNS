import { dayNumber, eachNight, weekday } from "./dates";
import { STUDIOS } from "./studios";

// GST on hotel accommodation in India (rates effective 22 Sep 2025):
// nightly tariff up to ₹7,500 → 5%, above ₹7,500 → 18%.
// Confirm with your accountant before launch; adjust here only.
export const GST_THRESHOLD = 7500;
export const GST_LOW = 0.05;
export const GST_HIGH = 0.18;

/** A studio's normal nightly prices, in INR before GST. */
export type RateCard = { rate: number; weekendRate: number };

/** A price for chosen dates: a fixed nightly price, or the normal price moved up or down by a percentage. */
export type SpecialRate = {
  id: string;
  /** null = every studio */
  studioSlug: string | null;
  /** First night, YYYY-MM-DD. */
  checkIn: string;
  /** The morning after the last night. */
  checkOut: string;
  mode: "fixed" | "percent";
  value: number;
  label: string;
  createdAt: string;
};

/** Everything needed to price a stay: set in the admin, defaults from lib/studios.ts. */
export type Pricing = { rates: Record<string, RateCard>; specials: SpecialRate[] };

export const DEFAULT_PRICING: Pricing = {
  rates: Object.fromEntries(STUDIOS.map((s) => [s.slug, { rate: s.rate, weekendRate: Math.round(s.rate * s.weekendPremium) }])),
  specials: [],
};

export const gstRateFor = (nightly: number) => (nightly > GST_THRESHOLD ? GST_HIGH : GST_LOW);

export function rateCard(pricing: Pricing, slug: string): RateCard {
  return pricing.rates[slug] ?? DEFAULT_PRICING.rates[slug] ?? { rate: 0, weekendRate: 0 };
}

/** The lowest normal nightly price, for "from ₹X a night". */
export function fromRate(pricing: Pricing, slug: string) {
  const c = rateCard(pricing, slug);
  return Math.min(c.rate, c.weekendRate);
}

export type NightCharge = {
  date: string;
  rate: number;
  /** Friday or Saturday night, priced differently from the rest of the week. */
  weekend: boolean;
  /** The special price's label when one applies, e.g. "Diwali". */
  special: string | null;
  gstRate: number;
  gst: number;
};

export type Quote = {
  nights: NightCharge[];
  nightCount: number;
  subtotal: number;
  gst: number;
  total: number;
  /** total in paise, for the payment gateway */
  totalPaise: number;
};

/** The special price for one night: a studio's own beats one for every studio; the newest wins a tie. */
function specialFor(pricing: Pricing, slug: string, date: string) {
  const n = dayNumber(date);
  let best: SpecialRate | null = null;
  for (const s of pricing.specials) {
    if (s.studioSlug !== null && s.studioSlug !== slug) continue;
    if (n < dayNumber(s.checkIn) || n >= dayNumber(s.checkOut)) continue;
    if (!best || beats(s, best)) best = s;
  }
  return best;
}

function beats(a: SpecialRate, b: SpecialRate) {
  const aOwn = a.studioSlug !== null;
  const bOwn = b.studioSlug !== null;
  return aOwn !== bOwn ? aOwn : a.createdAt > b.createdAt;
}

export function nightlyRate(pricing: Pricing, slug: string, date: string) {
  const card = rateCard(pricing, slug);
  const day = weekday(date);
  const fridayOrSaturday = day === 5 || day === 6;
  const normal = fridayOrSaturday ? card.weekendRate : card.rate;
  const weekend = fridayOrSaturday && card.weekendRate !== card.rate;
  const special = specialFor(pricing, slug, date);
  if (!special) return { rate: normal, weekend, special: null };
  const rate = special.mode === "fixed" ? special.value : Math.max(1, Math.round(normal * (1 + special.value / 100)));
  return { rate, weekend, special: special.label || "Special price" };
}

export function quoteStay(pricing: Pricing, slug: string, checkIn: string, checkOut: string): Quote {
  const nights = eachNight(checkIn, checkOut).map((date) => {
    const { rate, weekend, special } = nightlyRate(pricing, slug, date);
    const gstRate = gstRateFor(rate);
    return { date, rate, weekend, special, gstRate, gst: Math.round(rate * gstRate) };
  });
  const subtotal = nights.reduce((sum, n) => sum + n.rate, 0);
  const gst = nights.reduce((sum, n) => sum + n.gst, 0);
  const total = subtotal + gst;
  return { nights, nightCount: nights.length, subtotal, gst, total, totalPaise: total * 100 };
}
