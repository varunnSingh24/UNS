"use client";

import { motion, useReducedMotion } from "motion/react";

/**
 * Page transition: each route fades in from a soft veil. Opacity only, on
 * purpose: a transform or filter here would break GSAP pinning and any
 * position:fixed descendant (the mobile booking bar).
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
