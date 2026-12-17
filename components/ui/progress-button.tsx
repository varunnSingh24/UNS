"use client";

import { Check } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { Button, type ButtonProps } from "./button";

/**
 * A button that becomes its own progress bar. While `pending`, a fill sweeps across it (quickly at first,
 * then crawling, since we can't know the real time) and the label changes; when the work finishes the fill
 * completes and, on success, the button shows a tick for a moment. The labels share one cell, so the button
 * never changes width mid-way.
 */
export function ProgressButton({
  pending,
  pendingLabel,
  succeeded,
  successLabel = "Done",
  expected = 2.4,
  variant,
  className,
  disabled,
  children,
  ...props
}: ButtonProps & {
  pending: boolean;
  pendingLabel: React.ReactNode;
  /** Pass a new truthy value (e.g. the action's result) each time the work succeeds, to flash the tick. */
  succeeded?: unknown;
  successLabel?: React.ReactNode;
  /** Roughly how long the work takes, in seconds: sets the pace of the fill. */
  expected?: number;
}) {
  const reduce = useReducedMotion();
  const [seen, setSeen] = useState(succeeded);
  const [flash, setFlash] = useState(false);
  if (succeeded !== seen) {
    setSeen(succeeded);
    if (succeeded) setFlash(true);
  }
  useEffect(() => {
    if (!flash) return;
    const t = setTimeout(() => setFlash(false), 1800);
    return () => clearTimeout(t);
  }, [flash]);

  const phase = pending ? "pending" : flash ? "done" : "idle";
  const light = variant === "outline" || variant === "ghost";
  const fast = reduce ? { duration: 0 } : null;

  const label = (show: boolean, content: React.ReactNode) => (
    <span
      aria-hidden={!show}
      className={cn("inline-flex items-center justify-center gap-3 transition-[opacity,translate] duration-300 ease-luxe", show ? "opacity-100" : "pointer-events-none translate-y-1 opacity-0")}
    >
      {content}
    </span>
  );

  return (
    <Button
      variant={variant}
      disabled={disabled || pending}
      aria-busy={pending || undefined}
      data-phase={phase}
      className={cn("overflow-hidden", pending && "disabled:opacity-100", className)}
      {...props}
    >
      {/* Mounted only while working or just done, starting empty, so it can never flash in full. A failure
          fades it out where it stopped; a success runs it to the end first. */}
      <AnimatePresence>
        {phase !== "idle" && (
          <motion.span
            key="fill"
            aria-hidden
            className={cn("pointer-events-none absolute inset-0 origin-left", light ? "bg-champagne/20" : "bg-obsidian/20")}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: phase === "pending" ? 0.92 : 1 }}
            exit={{ opacity: 0, transition: fast ?? { duration: 0.45 } }}
            transition={fast ?? (phase === "pending" ? { duration: expected, ease: [0.12, 0.75, 0.3, 1] } : { duration: 0.25, ease: "easeOut" })}
          />
        )}
      </AnimatePresence>
      <span className="relative grid *:col-start-1 *:row-start-1">
        {label(phase === "idle", children)}
        {label(phase === "pending", pendingLabel)}
        {label(
          phase === "done",
          <>
            <Check strokeWidth={1.75} /> {successLabel}
          </>
        )}
      </span>
    </Button>
  );
}
