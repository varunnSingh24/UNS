"use client";

import { motion, useScroll, useSpring } from "motion/react";

/** Hairline reading progress along the bottom edge of the nav. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });
  return <motion.div aria-hidden className="absolute inset-x-0 bottom-0 h-px origin-left bg-champagne/70" style={{ scaleX }} />;
}
