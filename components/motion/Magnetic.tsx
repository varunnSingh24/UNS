"use client";

import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * Pulls its child toward the cursor once the cursor comes within `field` pixels of it, and springs back when
 * it leaves, so the button seems to reach for the pointer. Mouse and trackpad only, and off for reduced motion.
 */
export function Magnetic({ children, className, strength = 0.28, field = 36 }: { children: React.ReactNode; className?: string; strength?: number; field?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 18, mass: 0.4 });
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 18, mass: 0.4 });

  useEffect(() => {
    if (reduce || !window.matchMedia("(pointer: fine)").matches) return;
    let near = false;
    const onMove = (e: PointerEvent) => {
      const el = ref.current;
      if (!el || e.pointerType !== "mouse") return;
      // Measured from the resting box (minus the current pull), so the field doesn't travel with the button.
      const r = el.getBoundingClientRect();
      const left = r.left - x.get();
      const top = r.top - y.get();
      const inside = e.clientX > left - field && e.clientX < left + r.width + field && e.clientY > top - field && e.clientY < top + r.height + field;
      if (inside) {
        near = true;
        x.set((e.clientX - (left + r.width / 2)) * strength);
        y.set((e.clientY - (top + r.height / 2)) * strength);
      } else if (near) {
        near = false;
        x.set(0);
        y.set(0);
      }
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduce, strength, field, x, y]);

  return (
    <motion.div ref={ref} style={{ x, y }} className={cn("inline-flex", className)}>
      {children}
    </motion.div>
  );
}
