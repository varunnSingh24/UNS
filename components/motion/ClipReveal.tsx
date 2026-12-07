"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLayoutEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { safeContext } from "@/lib/safe-gsap";

gsap.registerPlugin(ScrollTrigger);

const FROM = {
  up: "inset(100% 0% 0% 0%)",
  down: "inset(0% 0% 100% 0%)",
  left: "inset(0% 0% 0% 100%)",
  right: "inset(0% 100% 0% 0%)",
  center: "inset(18% 18% 18% 18%)",
} as const;

/**
 * Curtain-style unmask: the frame opens with a clip-path while the photo
 * inside settles from a slight zoom. Pure CSS state when motion is reduced.
 */
export function ClipReveal({
  children,
  className,
  direction = "up",
  zoom = 1.28,
  delay = 0,
  start = "top 82%",
}: {
  children: React.ReactNode;
  className?: string;
  direction?: keyof typeof FROM;
  zoom?: number;
  delay?: number;
  start?: string;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    return safeContext(() => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: frame.current, start, once: true },
        delay,
      });
      tl.fromTo(
        frame.current,
        { clipPath: FROM[direction] },
        { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "expo.inOut" }
      ).fromTo(inner.current, { scale: zoom }, { scale: 1, duration: 2.2, ease: "expo.out" }, 0.1);
    });
  }, [direction, zoom, delay, start]);

  return (
    <div ref={frame} className={cn("relative overflow-hidden", className)}>
      <div ref={inner} className="absolute inset-0 will-change-transform">
        {children}
      </div>
    </div>
  );
}
