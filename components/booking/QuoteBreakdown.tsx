import { formatShort } from "@/lib/dates";
import type { Quote } from "@/lib/pricing";
import { cn, formatINR } from "@/lib/utils";

export function QuoteBreakdown({ quote, className, compact = false }: { quote: Quote; className?: string; compact?: boolean }) {
  // One line per price: "₹14,500 × 2 nights", "₹16,700 × 1 weekend night", "₹22,000 × 2 nights · Diwali".
  const byPrice = new Map<string, { rate: number; count: number; kind: string }>();
  for (const n of quote.nights) {
    const kind = n.special ?? (n.weekend ? "weekend" : "");
    const key = `${n.rate}|${kind}`;
    const g = byPrice.get(key) ?? { rate: n.rate, count: 0, kind };
    g.count++;
    byPrice.set(key, g);
  }
  const groups = [...byPrice.values()].map((g) => {
    const nights = `${g.kind === "weekend" ? "weekend " : ""}night${g.count > 1 ? "s" : ""}`;
    const tag = g.kind && g.kind !== "weekend" ? ` · ${g.kind}` : "";
    return { label: `${formatINR(g.rate)} × ${g.count} ${nights}${tag}`, amount: g.rate * g.count };
  });
  const gstRates = [...new Set(quote.nights.map((n) => Math.round(n.gstRate * 100)))].join(" / ");

  return (
    <dl className={cn("space-y-3 text-sm", className)}>
      {groups.map((g) => (
        <div key={g.label} className="flex justify-between gap-4">
          <dt className="text-stone">{g.label}</dt>
          <dd>{formatINR(g.amount)}</dd>
        </div>
      ))}
      <div className="flex justify-between gap-4">
        <dt className="text-stone">GST ({gstRates}%)</dt>
        <dd>{formatINR(quote.gst)}</dd>
      </div>
      <div className="flex justify-between gap-4 text-stone">
        <dt>Cleaning &amp; service fees</dt>
        <dd className="text-champagne">Included</dd>
      </div>
      <div className="flex items-baseline justify-between gap-4 border-t border-alabaster/10 pt-4">
        <dt className="text-[0.7rem] uppercase tracking-[0.22em]">Total{!compact && quote.nights[0] && <span className="ml-2 normal-case tracking-normal text-ash">from {formatShort(quote.nights[0].date)}</span>}</dt>
        <dd className="font-serif text-3xl font-light text-champagne">{formatINR(quote.total)}</dd>
      </div>
    </dl>
  );
}
