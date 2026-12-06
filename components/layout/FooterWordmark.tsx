"use client";

import { motion, useReducedMotion } from "motion/react";

/** Oversized sign-off: the wordmark rises letter by letter as the footer arrives. */
export function FooterWordmark() {
  const reduce = useReducedMotion();
  return (
    <motion.p
      aria-hidden
      className="flex select-none justify-between overflow-hidden px-[clamp(1.25rem,4vw,4rem)] pb-4 font-serif text-[clamp(3.2rem,14.5vw,15rem)] font-light leading-[0.85] text-alabaster/[0.07]"
      initial={reduce ? false : "hidden"}
      whileInView="show"
      viewport={{ once: true, margin: "0px 0px -5% 0px" }}
    >
      {"URBANNOVA".split("").map((ch, i) => (
        <motion.span
          key={i}
          className="inline-block"
          variants={{ hidden: { y: "100%" }, show: { y: "0%" } }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: i * 0.05 }}
        >
          {ch}
        </motion.span>
      ))}
    </motion.p>
  );
}
