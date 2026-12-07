import { MIN_REVIEWS_FOR_RATING, roundRating } from "@/lib/review-format";
import { cn } from "@/lib/utils";

/** Compact "★ 4.9 · 12 reviews". Shows the average only once there are enough reviews to mean something. */
export function RatingBadge({ average, count, className }: { average: number; count: number; className?: string }) {
  if (count < 1) return null;
  const label = `${count} review${count > 1 ? "s" : ""}`;
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs text-alabaster/85", className)}>
      {count >= MIN_REVIEWS_FOR_RATING ? (
        <>
          <span className="text-champagne" aria-hidden>★</span>
          <span className="font-medium">{roundRating(average)}</span>
          <span className="text-ash">· {label}</span>
        </>
      ) : (
        <span className="text-stone">{label}</span>
      )}
    </span>
  );
}
