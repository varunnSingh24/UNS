"use client";

import { animate, motion, useMotionValue, useReducedMotion } from "motion/react";
import { useState } from "react";
import { cn } from "@/lib/utils";

const TRAVEL = 16;

/**
 * An on/off switch for a setting. The knob stretches as it sets off and squashes as it lands. In a form it
 * submits "on" when switched on and nothing when off, exactly like a checkbox.
 */
export function Switch({
  name,
  defaultChecked = false,
  children,
  className,
}: {
  name?: string;
  defaultChecked?: boolean;
  /** The label; clicking it flips the switch too. */
  children: React.ReactNode;
  className?: string;
}) {
  const [on, setOn] = useState(defaultChecked);
  const reduce = useReducedMotion();
  const x = useMotionValue(defaultChecked ? TRAVEL : 0);
  const scaleX = useMotionValue(1);
  const scaleY = useMotionValue(1);
  const originX = useMotionValue(0.5);

  function toggle() {
    const next = !on;
    setOn(next);
    if (reduce) {
      x.set(next ? TRAVEL : 0);
      return;
    }
    // Stretch out of the side it's leaving, then squash flat against the side it reaches.
    originX.set(next ? 0 : 1);
    animate(x, next ? TRAVEL : 0, { type: "spring", stiffness: 520, damping: 30 });
    animate(scaleX, [1, 1.7, 0.82, 1], { duration: 0.42, times: [0, 0.3, 0.68, 1], ease: "easeOut" });
    animate(scaleY, [1, 0.72, 1.12, 1], { duration: 0.42, times: [0, 0.3, 0.68, 1], ease: "easeOut" });
  }

  return (
    <label className={cn("flex cursor-pointer items-start gap-3 text-sm text-stone", className)}>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        onClick={toggle}
        className={cn(
          "relative mt-px h-5 w-9 shrink-0 border transition-colors duration-300",
          on ? "border-champagne bg-champagne" : "border-alabaster/25 bg-transparent hover:border-alabaster/45"
        )}
      >
        <motion.span
          aria-hidden
          className={cn("absolute left-[3px] top-[3px] size-3 transition-colors duration-300", on ? "bg-obsidian" : "bg-stone")}
          style={{ x, scaleX, scaleY, originX }}
        />
      </button>
      <span>{children}</span>
      {name && on && <input type="hidden" name={name} value="on" />}
    </label>
  );
}
