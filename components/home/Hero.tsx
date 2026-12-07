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
  const frame = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const { introDone } = useIntro();

  // Arrival: the room settles into frame as the opening curtain lifts.
  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!introDone) {
      gsap.set(image.current, { scale: 1.22 });
      return;
    }
    const tween = gsap.to(image.current, { scale: 1.06, duration: 2.8, ease: "expo.out" });
    return () => {
      tween.kill();
    };
  }, [introDone]);

  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    return safeContext(() => {
      // Scroll: the frame recedes like a camera dolly while the photo drifts slower than the page.
      const tl = gsap.timeline({
        scrollTrigger: { trigger: section.current, start: "top top", end: "bottom top", scrub: 0.6 },
      });
      tl.to(frame.current, { scale: 0.86, borderRadius: 4, ease: "none" }, 0)
        .to(image.current, { yPercent: 16, ease: "none" }, 0)
        .to(copy.current, { yPercent: -40, opacity: 0, ease: "none" }, 0);
    });
  }, []);

  return (
    <section ref={section} className="relative h-[100svh] min-h-[680px] overflow-hidden bg-obsidian" aria-label="Welcome">
      <div ref={frame} className="absolute inset-0 origin-top overflow-hidden will-change-transform">
        <div ref={image} className="absolute inset-0 scale-[1.06] will-change-transform">
          <BlurImage src={HERO_IMAGE.src} alt={HERO_IMAGE.alt} fill preload sizes="100vw" quality={78} className="object-cover" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-obsidian/70 via-obsidian/20 to-obsidian/90" />
        <div className="absolute inset-0 bg-gradient-to-r from-obsidian/60 via-transparent to-transparent" />
      </div>

      <div ref={copy} className="container-luxe relative z-10 flex h-full flex-col justify-end pb-[320px] lg:pb-[170px]">
        <motion.p
          className="eyebrow mb-6 flex items-center gap-4"
          initial={false}
          animate={introDone ? { opacity: 1, x: 0 } : { opacity: 0, x: -16 }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.5 }}
        >
          <span className="h-px w-10 bg-champagne" /> Nine private residences · Pune
        </motion.p>
        <LineReveal
          as="h1"
          immediate
          play={introDone}
          delay={0.45}
          className="font-serif text-display font-light tracking-[-0.01em]"
          lines={[
            "Architectural Living.",
            <span key="2" className="serif-italic text-champagne-soft">
              Curated for Pune.
            </span>,
          ]}
        />
        <motion.p
          className="mt-6 max-w-md text-[0.95rem] leading-relaxed text-stone"
          initial={false}
          animate={introDone ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.8 }}
        >
          Design-led studios at Lodha Belmondo and Vishal Nagar, with hotel-grade service and the privacy of your own address.
        </motion.p>
        {proof && (
          <motion.a
            href="#stories"
            className="mt-4 inline-flex items-center gap-2.5 text-xs text-alabaster/85 transition-colors hover:text-champagne"
            initial={false}
            animate={introDone ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 1 }}
          >
            <Stars value={proof.average} size={14} />
            <span className="font-medium">{roundRating(proof.average)}</span>
            <span className="text-ash">· {proof.count} guest reviews</span>
          </motion.a>
        )}
      </div>

      <div className="absolute inset-x-0 bottom-6 z-20 sm:bottom-8">
        <div className="container-luxe">
          <BookingBar />
        </div>
      </div>
    </section>
  );
}
