"use client";

import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { useEffect, useId, useRef } from "react";
import { toast } from "sonner";
import { useSaved } from "@/hooks/use-saved";
import { cn } from "@/lib/utils";

const HEART = "M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z";
// A gentle surface, three heart-widths long: it can slide up to two wavelengths left and still cover the heart.
const WAVE = "M0 3 Q 6 0 12 3 T 24 3 T 36 3 T 48 3 T 60 3 T 72 3 V 30 H 0 Z";

/**
 * Save a studio to the guest's shortlist. The heart fills with liquid gold that sloshes as it rises,
 * and drains away when the studio is removed.
 */
export function SaveHeart({ slug, name, withLabel = false, className }: { slug: string; name: string; withLabel?: boolean; className?: string }) {
  const { saved, toggle } = useSaved();
  const on = saved.includes(slug);
  const reduce = useReducedMotion();
  const clip = `heart-${useId().replace(/[^\w-]/g, "")}`;

  const level = useMotionValue(on ? 1 : 0);
  const surface = useTransform(level, [0, 1], [22, -4]);
  const slosh = useMotionValue(0);
  const pop = useMotionValue(1);
  const byGuest = useRef(false);

  // Follow the saved state: animated when this button changed it, set straight away otherwise
  // (the page loading with it already saved, or another copy of the button on the same page).
  useEffect(() => {
    const target = on ? 1 : 0;
    if (!byGuest.current || reduce) {
      level.set(target);
      return;
    }
    byGuest.current = false;
    slosh.set(0);
    if (on) {
      animate(level, target, { duration: 0.9, ease: [0.4, 0, 0.2, 1] });
      animate(slosh, -48, { duration: 1.2, ease: [0.3, 0.5, 0.4, 1] });
      animate(pop, [1, 1.22, 0.94, 1], { duration: 0.5, times: [0, 0.35, 0.7, 1] });
    } else {
      animate(level, target, { duration: 0.55, ease: [0.5, 0, 0.75, 0] });
      animate(slosh, -24, { duration: 0.6, ease: "easeIn" });
    }
  }, [on, reduce, level, slosh, pop]);

  function onClick() {
    byGuest.current = true;
    const wasEmpty = saved.length === 0;
    const nowSaved = toggle(slug);
    if (nowSaved && wasEmpty) toast("Saved to your shortlist", { description: "Find it under “Saved” in the collection." });
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      aria-label={on ? `Remove ${name} from your saved studios` : `Save ${name}`}
      className={cn(
        "group/heart inline-flex items-center gap-2 text-alabaster/80 transition-colors hover:text-champagne",
        withLabel ? "-my-2 py-2 text-[0.62rem] uppercase tracking-[0.22em]" : "size-10 justify-center",
        on && "text-champagne",
        className
      )}
    >
      <motion.svg viewBox="0 0 24 24" aria-hidden className="size-5 overflow-visible" style={{ scale: pop }}>
        <defs>
          <clipPath id={clip}>
            <path d={HEART} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clip})`}>
          <motion.g style={{ y: surface }}>
            <motion.path d={WAVE} className="fill-champagne" style={{ x: slosh }} />
          </motion.g>
        </g>
        <path d={HEART} fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />
      </motion.svg>
      {withLabel && <span>{on ? "Saved" : "Save"}</span>}
    </button>
  );
}
