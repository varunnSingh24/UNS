import { BadgeCheck, CornerDownRight, MapPin } from "lucide-react";
import Link from "next/link";
import { formatReviewDate, formatStayMonth, SOURCE_LABELS, TRIP_LABELS } from "@/lib/review-format";
import type { Review } from "@/lib/store/types";
import { getStudio } from "@/lib/studios";
import { cn } from "@/lib/utils";
import { Stars } from "./Stars";

export function ReviewCard({ review, large = false, showStudio = true, className }: { review: Review; large?: boolean; showStudio?: boolean; className?: string }) {
  const studio = getStudio(review.studioSlug);
  const initial = review.guestName.trim()[0]?.toUpperCase() ?? "G";
  return (
    <article className={cn("flex h-full flex-col justify-between gap-8 border border-alabaster/10 bg-obsidian-2 p-7 md:p-9", large && "md:p-12", className)}>
      <div>
        <div className="flex items-center justify-between gap-4">
          <Stars value={review.rating} size={large ? 20 : 16} />
          <span className="label">{formatReviewDate(review.createdAt)}</span>
        </div>
        {review.title && <h3 className={cn("mt-6 font-serif font-light text-alabaster", large ? "text-4xl md:text-5xl" : "text-2xl")}>{review.title}</h3>}
        <p className={cn("text-stone", review.title ? "mt-4" : "mt-6", large ? "text-lg leading-relaxed" : "text-[0.95rem] leading-[1.75]")}>
          <span className="font-serif text-2xl leading-none text-champagne/60" aria-hidden>“</span>
          {review.body}
          <span className="font-serif text-2xl leading-none text-champagne/60" aria-hidden>”</span>
        </p>

        {review.hostReply && (
          <div className="mt-6 border-l border-champagne/50 pl-4">
            <p className="flex items-center gap-2 text-[0.62rem] uppercase tracking-[0.2em] text-champagne">
              <CornerDownRight className="size-3.5" strokeWidth={1.5} /> Reply from the Urban Nova team
            </p>
            <p className="mt-2 text-sm leading-relaxed text-stone">{review.hostReply}</p>
          </div>
        )}
      </div>

      <footer className="flex items-center gap-4 border-t border-alabaster/10 pt-5">
        <span className="grid size-11 shrink-0 place-items-center rounded-full border border-champagne/40 font-serif text-lg text-champagne" aria-hidden>
          {initial}
        </span>
        <div className="min-w-0 text-sm">
          <p className="font-medium">
            {review.guestName}
            {review.guestCity && (
              <span className="ml-2 inline-flex items-center gap-1 font-normal text-ash">
                <MapPin className="size-3" strokeWidth={1.5} /> {review.guestCity}
              </span>
            )}
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-ash">
            {[review.tripType && TRIP_LABELS[review.tripType], formatStayMonth(review.stayMonth)].filter(Boolean).join(" · ")}
            {showStudio && studio && (
              <>
                {" · "}
                <Link href={`/studios/${studio.slug}`} className="text-stone underline-offset-4 hover:text-champagne hover:underline">
                  {studio.name}
                </Link>
              </>
            )}
          </p>
          <p className={cn("mt-2 inline-flex items-center gap-1.5 text-[0.6rem] uppercase tracking-[0.18em]", review.verified ? "text-champagne" : "text-ash")}>
            {review.verified && <BadgeCheck className="size-3.5" strokeWidth={1.5} />} {SOURCE_LABELS[review.source]}
          </p>
        </div>
      </footer>
    </article>
  );
}
