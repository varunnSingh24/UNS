"use client";

import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

const ease = [0.22, 1, 0.36, 1] as const;

/** Soft rise-and-fade as an element enters the viewport. */
export function FadeUp({
  children,
  className,
  delay = 0,
  y = 28,
  as = "div",
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  as?: "div" | "p" | "li" | "span";
}) {
  const reduce = useReducedMotion();
  const Comp = motion[as];
  return (
    <Comp
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 1.1, ease, delay }}
    >
      {children}
    </Comp>
  );
}

/** Editorial headline: each line rises out of its own mask. */
const MotionTags = { h1: motion.h1, h2: motion.h2, h3: motion.h3, p: motion.p };

export function LineReveal({
  lines,
  className,
  lineClassName,
  delay = 0,
  as = "h2",
  immediate = false,
  play = true,
  id,
}: {
  id?: string;
  /** With `immediate`, holds the reveal until this turns true. */
  play?: boolean;
  lines: React.ReactNode[];
  className?: string;
  lineClassName?: string;
  delay?: number;
  as?: "h1" | "h2" | "h3" | "p";
  immediate?: boolean;
}) {
  const reduce = useReducedMotion();
  const Tag = MotionTags[as];
  // The observer sits on the heading itself: the masked lines are clipped by
  // their wrappers, so observing them directly would never report as visible.
  const trigger = immediate
    ? { animate: play ? "show" : "hidden" }
    : { whileInView: "show", viewport: { once: true, margin: "0px 0px -10% 0px" } };
  return (
    <Tag id={id} className={className} initial={reduce ? false : "hidden"} {...trigger}>
      {lines.map((line, i) => (
        <span key={i} className="-mb-[0.14em] block overflow-hidden pb-[0.22em]">
          <motion.span
            className={cn("block", lineClassName)}
            variants={{ hidden: { y: "130%" }, show: { y: "0%" } }}
            transition={{ duration: 1.2, ease, delay: delay + i * 0.09 }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}
