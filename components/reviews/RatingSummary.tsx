"use client";

import { motion, useReducedMotion } from "motion/react";
import { formatReviewDate, roundRating } from "@/lib/review-format";
import type { ReviewSummary } from "@/lib/store/types";
import { Stars } from "./Stars";

/** Average, count and a distribution that grows into place as it scrolls into view. */
export function RatingSummary({ summary }: { summary: ReviewSummary }) {
  const reduce = useReducedMotion();
  const max = Math.max(...summary.distribution, 1);
  return (
    <div className="min-w-0 border border-alabaster/10 bg-obsidian-2 p-6 sm:p-8 md:p-10">
      <div className="flex flex-wrap items-end gap-x-5 gap-y-3">
        <p className="font-serif text-7xl font-light leading-[0.8] text-champagne sm:text-8xl">{roundRating(summary.average)}</p>
        <div className="pb-1">
          <Stars value={summary.average} size={20} />
          <p className="mt-2 text-xs uppercase tracking-[0.2em] text-ash">
            {summary.count} guest {summary.count === 1 ? "review" : "reviews"}
          </p>
        </div>
      </div>
      <ul className="mt-8 space-y-2.5" aria-label="Rating breakdown">
        {[5, 4, 3, 2, 1].map((stars) => {
          const n = summary.distribution[stars - 1];
          return (
            <li key={stars} className="flex items-center gap-3 text-xs text-stone">
              <span className="w-6 shrink-0 text-right tabular-nums">{stars}★</span>
              <span className="h-1 flex-1 bg-alabaster/10">
                <motion.span
                  className="block h-1 origin-left bg-champagne"
                  style={{ width: `${(n / max) * 100}%` }}
                  initial={reduce ? false : { scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: (5 - stars) * 0.08 }}
                />
              </span>
              <span className="w-6 shrink-0 tabular-nums text-ash">{n}</span>
            </li>
          );
        })}
      </ul>
      {summary.latestAt && <p className="mt-8 border-t border-alabaster/10 pt-5 text-xs text-ash">Latest review: {formatReviewDate(summary.latestAt)}</p>}
    </div>
  );
}
