import { formatShort } from "@/lib/dates";
import type { Quote } from "@/lib/pricing";
import { cn, formatINR } from "@/lib/utils";

export function QuoteBreakdown({ quote, className, compact = false }: { quote: Quote; className?: string; compact?: boolean }) {
  const weekendNights = quote.nights.filter((n) => n.weekend);
  const weekdayNights = quote.nights.filter((n) => !n.weekend);
  const groups = [
    weekdayNights.length && { label: `${formatINR(weekdayNights[0].rate)} × ${weekdayNights.length} night${weekdayNights.length > 1 ? "s" : ""}`, amount: weekdayNights.reduce((s, n) => s + n.rate, 0) },
    weekendNights.length && { label: `${formatINR(weekendNights[0].rate)} × ${weekendNights.length} weekend night${weekendNights.length > 1 ? "s" : ""}`, amount: weekendNights.reduce((s, n) => s + n.rate, 0) },
  ].filter(Boolean) as { label: string; amount: number }[];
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
