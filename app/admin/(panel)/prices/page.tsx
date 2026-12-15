import { Trash2 } from "lucide-react";
import { RatesForm, SpecialRateForm } from "@/components/admin/Prices";
import { Empty, PageHeader, stayLabel, studioLabel } from "@/components/admin/ui";
import { removeSpecialRate } from "@/lib/admin/actions";
import { requireAdmin } from "@/lib/admin/auth";
import { todayInIndia } from "@/lib/booking-server";
import { addDays, nightsBetween, weekday } from "@/lib/dates";
import { loadPricing } from "@/lib/prices";
import { GST_THRESHOLD, nightlyRate, type SpecialRate } from "@/lib/pricing";
import { getStore } from "@/lib/store";
import { STUDIOS } from "@/lib/studios";
import { cn, formatINR } from "@/lib/utils";

export const instant = false;
const PREVIEW_NIGHTS = 21;
const DOW = ["S", "M", "T", "W", "T", "F", "S"];

const describe = (s: SpecialRate) =>
  s.mode === "fixed" ? `${formatINR(s.value)} a night` : `${s.value > 0 ? "+" : "−"}${Math.abs(s.value)}% on the normal price`;

export default async function AdminPrices() {
  await requireAdmin();
  const today = todayInIndia();
  const [pricing, saved] = await Promise.all([loadPricing(), getStore().getRates()]);
  const upcoming = pricing.specials.filter((s) => s.checkOut > today);
  const nights = Array.from({ length: PREVIEW_NIGHTS }, (_, i) => addDays(today, i));

  return (
    <>
      <PageHeader eyebrow="Inventory" title="Prices" />
      <p className="-mt-4 mb-10 max-w-3xl text-sm leading-relaxed text-stone">
        Prices are per night, before GST. Guests always see the full total with GST added: 5% on nights up to{" "}
        {formatINR(GST_THRESHOLD)}, 18% above. A change shows on the website and in checkout straight away. Guests who
        already booked keep the price they paid.
      </p>

      <h2 className="mb-4 font-serif text-2xl font-light">Normal prices</h2>
      <RatesForm rates={pricing.rates} saved={Object.keys(saved)} />

      <h2 className="mb-2 mt-14 font-serif text-2xl font-light">Special prices</h2>
      <p className="mb-5 max-w-3xl text-sm leading-relaxed text-stone">
        For festivals, long weekends, events or quiet weeks. A special price for one studio wins over one for all studios.
        If two overlap, the newer one wins.
      </p>
      <SpecialRateForm today={today} />

      <div className="mt-6">
        {upcoming.length === 0 ? (
          <Empty>No special prices coming up.</Empty>
        ) : (
          <ul className="divide-y divide-alabaster/10 border-y border-alabaster/10">
            {upcoming.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
                <div>
                  <p className="text-sm">
                    {s.label || "Special price"} <span className="text-ash">· {s.studioSlug ? studioLabel(s.studioSlug) : "All studios"}</span>
                  </p>
                  <p className="text-xs text-ash">
                    {stayLabel(s)} · {nightsBetween(s.checkIn, s.checkOut)} night{nightsBetween(s.checkIn, s.checkOut) === 1 ? "" : "s"} · {describe(s)}
                  </p>
                </div>
                <form action={removeSpecialRate}>
                  <input type="hidden" name="id" value={s.id} />
                  <button type="submit" className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-ash transition-colors hover:text-danger">
                    <Trash2 className="size-3.5" strokeWidth={1.5} /> Remove
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </div>

      <h2 className="mb-2 mt-14 font-serif text-2xl font-light">Next three weeks</h2>
      <p className="mb-5 text-sm text-stone">What each night costs right now, before GST. Gold marks a special price.</p>
      <div className="overflow-x-auto border border-alabaster/10 bg-obsidian-2" data-lenis-prevent>
        <table className="w-full min-w-[1100px] text-sm">
          <thead>
            <tr className="border-b border-alabaster/10">
              <th className="px-4 py-2 text-left text-[0.6rem] font-medium uppercase tracking-[0.2em] text-ash">Studio</th>
              {nights.map((d) => (
                <th key={d} className={cn("px-1 py-2 text-center font-normal", (weekday(d) === 5 || weekday(d) === 6) && "bg-alabaster/[0.03]")}>
                  <span className="block text-[0.55rem] text-ash">{DOW[weekday(d)]}</span>
                  <span className="block text-[0.7rem] text-stone">{Number(d.slice(8))}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {STUDIOS.map((s) => (
              <tr key={s.slug} className="border-b border-alabaster/5 last:border-b-0">
                <td className="whitespace-nowrap px-4 py-2.5">{s.name}</td>
                {nights.map((d) => {
                  const n = nightlyRate(pricing, s.slug, d);
                  return (
                    <td
                      key={d}
                      title={`${formatINR(n.rate)}${n.special ? ` · ${n.special}` : ""}`}
                      className={cn("px-1 py-2.5 text-center text-[0.68rem] tabular-nums", n.special ? "text-champagne" : "text-stone", (weekday(d) === 5 || weekday(d) === 6) && "bg-alabaster/[0.03]")}
                    >
                      {(n.rate / 1000).toFixed(n.rate % 1000 ? 1 : 0)}k
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
