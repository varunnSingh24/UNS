import { eachNight, weekday } from "./dates";
import type { Studio } from "./studios";

// GST on hotel accommodation in India (rates effective 22 Sep 2025):
// nightly tariff up to ₹7,500 → 5%, above ₹7,500 → 18%.
// Confirm with your accountant before launch; adjust here only.
export const GST_THRESHOLD = 7500;
export const GST_LOW = 0.05;
export const GST_HIGH = 0.18;

export type NightCharge = { date: string; rate: number; weekend: boolean; gstRate: number; gst: number };

export type Quote = {
  nights: NightCharge[];
  nightCount: number;
  subtotal: number;
  gst: number;
  total: number;
  /** total in paise, for the payment gateway */
  totalPaise: number;
};

export function nightlyRate(studio: Pick<Studio, "rate" | "weekendPremium">, date: string) {
  const day = weekday(date);
  const weekend = day === 5 || day === 6; // Fri & Sat nights
  const rate = Math.round(weekend ? studio.rate * studio.weekendPremium : studio.rate);
  return { rate, weekend: weekend && studio.weekendPremium > 1 };
}

export function quoteStay(
  studio: Pick<Studio, "rate" | "weekendPremium">,
  checkIn: string,
  checkOut: string
): Quote {
  const nights = eachNight(checkIn, checkOut).map((date) => {
    const { rate, weekend } = nightlyRate(studio, date);
    const gstRate = rate > GST_THRESHOLD ? GST_HIGH : GST_LOW;
    return { date, rate, weekend, gstRate, gst: Math.round(rate * gstRate) };
  });
  const subtotal = nights.reduce((sum, n) => sum + n.rate, 0);
  const gst = nights.reduce((sum, n) => sum + n.gst, 0);
  const total = subtotal + gst;
  return { nights, nightCount: nights.length, subtotal, gst, total, totalPaise: total * 100 };
}
