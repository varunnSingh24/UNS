"use client";

import { animate, motion, useMotionValue, type AnimationPlaybackControls } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { cn } from "@/lib/utils";

/**
 * Press and hold to confirm, for actions that are hard to take back. A bar fills across the button while it
 * is held; letting go early drains it and nothing happens. Works with a mouse, a finger, or by holding Space
 * or Enter. Inside a form it submits the form (after the browser's own field checks) once the bar is full.
 */
export function HoldButton({
  children,
  holdingLabel = "Keep holding…",
  pendingLabel = "Working…",
  ms = 1100,
  onConfirm,
  size = "md",
  className,
}: {
  children: React.ReactNode;
  holdingLabel?: React.ReactNode;
  /** Shown while the form it submits is being processed. */
  pendingLabel?: React.ReactNode;
  /** How long to hold, in milliseconds. */
  ms?: number;
  /** Called when the hold completes, instead of submitting the surrounding form. */
  onConfirm?: () => void;
  size?: "sm" | "md";
  className?: string;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const progress = useMotionValue(0);
  const run = useRef<AnimationPlaybackControls | null>(null);
  const [holding, setHolding] = useState(false);
  // Set the moment the hold completes, so the label goes straight to "working" while the form submits.
  const [confirmed, setConfirmed] = useState(false);
  const { pending } = useFormStatus();
  const [wasPending, setWasPending] = useState(pending);
  if (pending !== wasPending) {
    setWasPending(pending);
    if (!pending) setConfirmed(false);
  }
  const busy = pending || confirmed;
  const hint = useId();

  // A submission that comes back with an error leaves the button usable again.
  useEffect(() => {
    if (!pending && progress.get() >= 1) run.current = animate(progress, 0, { duration: 0.4, ease: [0.22, 1, 0.36, 1] });
  }, [pending, progress]);

  function complete() {
    setHolding(false);
    navigator.vibrate?.(12);
    if (onConfirm) {
      onConfirm();
      run.current = animate(progress, 0, { duration: 0.4, delay: 0.3 });
      return;
    }
    const form = ref.current?.form;
    if (!form) return;
    if (!form.checkValidity()) {
      form.reportValidity();
      run.current = animate(progress, 0, { duration: 0.4, ease: [0.22, 1, 0.36, 1] });
      return;
    }
    setConfirmed(true);
    form.requestSubmit();
  }

  function start() {
    if (busy) return;
    setHolding(true);
    run.current?.stop();
    const left = 1 - progress.get();
    run.current = animate(progress, 1, { duration: (ms / 1000) * left, ease: "linear", onComplete: complete });
  }

  function release() {
    if (progress.get() >= 1 || busy) return;
    setHolding(false);
    run.current?.stop();
    run.current = animate(progress, 0, { duration: 0.35, ease: [0.22, 1, 0.36, 1] });
  }

  const label = (show: boolean, content: React.ReactNode) => (
    <span aria-hidden={!show} className={cn("inline-flex items-center justify-center gap-2 transition-opacity duration-200", show ? "opacity-100" : "opacity-0")}>
      {content}
    </span>
  );

  return (
    <>
      <button
        ref={ref}
        type="button"
        disabled={busy}
        aria-describedby={hint}
        aria-busy={busy || undefined}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          start();
        }}
        onPointerUp={release}
        onPointerCancel={release}
        onKeyDown={(e) => {
          if (e.key !== " " && e.key !== "Enter") return;
          e.preventDefault();
          if (!e.repeat) start();
        }}
        onKeyUp={(e) => {
          if (e.key === " " || e.key === "Enter") release();
        }}
        onBlur={release}
        onContextMenu={(e) => e.preventDefault()}
        className={cn(
          "relative inline-flex select-none items-center justify-center overflow-hidden border border-danger/50 font-medium uppercase text-danger transition-colors duration-300 [-webkit-touch-callout:none] [touch-action:manipulation] hover:border-danger disabled:cursor-progress",
          size === "sm" ? "h-9 px-4 text-[0.62rem] tracking-[0.16em]" : "h-12 px-7 text-[0.7rem] tracking-[0.22em]",
          holding && "border-danger",
          className
        )}
      >
        <motion.span aria-hidden className="pointer-events-none absolute inset-0 origin-left bg-danger/25" style={{ scaleX: progress }} />
        <span className="relative grid *:col-start-1 *:row-start-1">
          {label(!holding && !busy, children)}
          {label(holding && !busy, holdingLabel)}
          {label(busy, pendingLabel)}
        </span>
      </button>
      <span id={hint} className="sr-only">
        Press and hold to confirm.
      </span>
    </>
  );
}
