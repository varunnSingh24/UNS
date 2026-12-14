"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "motion/react";
import { useLayoutEffect, useRef } from "react";
import { useIntro } from "@/components/layout/IntroContext";
import { LineReveal } from "@/components/motion/Reveal";
import { Stars } from "@/components/reviews/Stars";
import { BlurImage } from "@/components/ui/blur-image";
import { roundRating } from "@/lib/review-format";
import { HERO_IMAGE } from "@/lib/studios";
import { BookingBar } from "./BookingBar";
import { safeContext } from "@/lib/safe-gsap";

gsap.registerPlugin(ScrollTrigger);

export function Hero({ proof = null }: { proof?: { average: number; count: number } | null }) {
  const section = useRef<HTMLElement>(null);
  const drift = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLDivElement>(null);
  const { introDone } = useIntro();

  // Arrival: the room settles into frame as the opening curtain lifts.
  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!introDone) {
      gsap.set(image.current, { scale: 1.16 });
      return;
    }
    const tween = gsap.to(image.current, { scale: 1.02, duration: 2.8, ease: "expo.out" });
    return () => {
      tween.kill();
    };
  }, [introDone]);

  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    return safeContext(() => {
      // Scroll: the photo drifts a little slower than the page.
      gsap.to(drift.current, {
        yPercent: 9,
        ease: "none",
        scrollTrigger: { trigger: section.current, start: "top top", end: "bottom top", scrub: 0.6 },
      });
    });
  }, []);

  const enter = (delay: number) => ({
    initial: false as const,
    animate: introDone ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 },
    transition: { duration: 1, ease: [0.22, 1, 0.36, 1] as const, delay },
  });

  return (
    <section ref={section} className="relative flex min-h-[100svh] flex-col overflow-hidden bg-obsidian lg:h-[100svh] lg:min-h-[700px]" aria-label="Welcome">
      {/* The photograph, undimmed. Its top and bottom edges dissolve into the page, so the menu and headline sit on dark. */}
      <div className="relative h-[38svh] min-h-[260px] sm:h-[40svh] shrink-0 overflow-hidden [mask-image:linear-gradient(to_bottom,transparent_2.25rem,black_9.5rem,black_78%,transparent)] lg:h-auto lg:min-h-0 lg:flex-1 lg:shrink">
        <div ref={drift} className="absolute inset-0 will-change-transform">
          <div ref={image} className="absolute inset-0 scale-[1.02] will-change-transform">
            <BlurImage src={HERO_IMAGE.src} alt={HERO_IMAGE.alt} fill preload sizes="100vw" quality={78} className="object-cover" />
          </div>
        </div>
      </div>

      <div className="container-luxe relative z-10 shrink-0 pb-6 sm:pb-8 lg:mt-1">
        <div className="grid gap-y-4 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-x-16 lg:gap-y-5">
          <motion.p className="eyebrow flex items-center gap-4" {...enter(0.5)}>
            <span className="h-px w-10 bg-champagne max-sm:hidden" /> Nine private residences · Pune
          </motion.p>
          <LineReveal
            as="h1"
            immediate
            play={introDone}
            delay={0.45}
            className="font-serif text-[clamp(2.1rem,11vw,5.5rem)] font-light leading-[1] tracking-[-0.01em] lg:col-span-2 lg:flex lg:gap-[0.24em] lg:whitespace-nowrap lg:text-[clamp(3.9rem,6.3vw,6rem)]"
            lines={[
              "Architectural Living.",
              <span key="2" className="serif-italic text-champagne-soft">
                Curated for Pune.
              </span>,
            ]}
          />
          <motion.div className="max-w-md lg:col-start-2 lg:row-start-1" {...enter(0.8)}>
            <p className="text-[0.95rem] leading-relaxed text-stone">
              Design-led studios at Lodha Belmondo and Vishal Nagar, with hotel-grade service and the privacy of your own address.
            </p>
            {proof && (
              <a href="#stories" className="mt-3 inline-flex items-center gap-2.5 text-xs text-alabaster/85 transition-colors hover:text-champagne">
                <Stars value={proof.average} size={14} />
                <span className="font-medium">{roundRating(proof.average)}</span>
                <span className="text-ash">· {proof.count} guest reviews</span>
              </a>
            )}
          </motion.div>
        </div>
        <div className="mt-6 lg:mt-7">
          <BookingBar />
        </div>
      </div>
    </section>
  );
}
