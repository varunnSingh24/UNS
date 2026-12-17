"use client";

import { motion, useReducedMotion, useScroll, useSpring, useTransform, useVelocity, type MotionValue } from "motion/react";

/**
 * Turns how fast something is moving into a small lean: nothing at rest, up to `max` at `range` px/s.
 * The speed is smoothed with a spring, so the lean eases in and settles back when the motion stops.
 */
export function useVelocityLean(value: MotionValue<number>, max: number, range = 2400) {
  const velocity = useVelocity(value);
  const smooth = useSpring(velocity, { stiffness: 260, damping: 42, mass: 0.6 });
  return useTransform(smooth, [-range, 0, range], [-max, 0, max], { clamp: true });
}

/** Leans its contents sideways while the page is being scrolled, harder the faster it goes. */
export function ScrollSkew({ children, className, max = 7 }: { children: React.ReactNode; className?: string; max?: number }) {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const skewX = useVelocityLean(scrollY, -max);
  return (
    <motion.div className={className} style={reduce ? undefined : { skewX }}>
      {children}
    </motion.div>
  );
}

/** For a horizontal strip: how far each item should turn while the strip is being swiped. */
export function useStripTilt(container: React.RefObject<HTMLElement | null>, max = 10) {
  const { scrollX } = useScroll({ container });
  return useVelocityLean(scrollX, -max, 2600);
}
