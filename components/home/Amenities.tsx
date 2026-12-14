"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLayoutEffect, useRef } from "react";
import { Parallax } from "@/components/motion/Parallax";
import { FadeUp, LineReveal } from "@/components/motion/Reveal";
import { BlurImage } from "@/components/ui/blur-image";
import { SCENES } from "@/lib/studios";
import { safeMatchMedia } from "@/lib/safe-gsap";

gsap.registerPlugin(ScrollTrigger);

const PERKS = [
  {
    title: "Hotel-grade linens",
    kicker: "Sleep",
    body: "Four-hundred-thread-count Egyptian cotton, goose-down alternative duvets and a pillow menu. Pressed, never folded from a dryer.",
    image: SCENES.linens,
    alt: "A king bed dressed in white linen between two brass pendant lights",
  },
  {
    title: "24 / 7 digital check‑in",
    kicker: "Arrive",
    body: "Your smart-lock PIN arrives on WhatsApp the morning you check in. Walk in at midnight or at noon. No desk, no queue, no paperwork.",
    image: SCENES.arrive,
    alt: "A warmly lit living room, ready for a late arrival",
  },
  {
    title: "300 Mbps fibre",
    kicker: "Work",
    body: "Fast, steady Wi-Fi in every studio. Need a proper desk and an ergonomic chair? Tell us, and we'll point you to the right one.",
    image: SCENES.work,
    alt: "A bedroom with a desk and ergonomic chair by the window",
  },
  {
    title: "Curated interiors",
    kicker: "Live",
    body: "Emerald velvet in one, midnight blue in the next. Every studio has its own palette, its own art on the walls and its own mood after dark.",
    image: SCENES.interiors,
    alt: "A living room with a midnight-blue sofa, abstract art and lamplight",
  },
  {
    title: "Discreet housekeeping",
    kicker: "Rest",
    body: "Daily, twice-weekly or weekly, on your schedule. Fresh linen, restocked pantry and a turned-down bed, arranged around your day.",
    image: SCENES.housekeeping,
    alt: "A freshly made bed with folded towel swans",
  },
];

const DAY = [
  { time: "07:30", title: "Coffee on the balcony", image: SCENES.balcony, alt: "Two chairs on a balcony above the trees" },
  { time: "10:00", title: "Deep work, uninterrupted", image: SCENES.desk, alt: "A desk and ergonomic chair beside a made bed" },
  { time: "14:00", title: "A frame after lunch", image: SCENES.snooker, alt: "A pool table and two red wingback chairs" },
  { time: "17:30", title: "Out on the water", image: SCENES.water, alt: "A jetty and boats at sunset" },
  { time: "18:15", title: "Last light on the greens", image: SCENES.golf, alt: "A golf green and bunker under a pink sky" },
  { time: "19:00", title: "A swim under the palms", image: SCENES.pool, alt: "A palm-lined pool glowing at dusk" },
  { time: "20:30", title: "City lights, lights low", image: SCENES.night, alt: "Two balcony chairs facing hills and city lights" },
];

function PerkPanels() {
  return (
    <div className="relative">
      {PERKS.map((p, i) => (
        <article key={p.title} className="sticky top-0 h-[100svh] overflow-hidden border-t border-alabaster/10 bg-obsidian">
          <Parallax className="absolute inset-0" amount={10}>
            <BlurImage src={p.image} alt={p.alt} fill sizes="100vw" className="object-cover" />
          </Parallax>
          <div className="absolute inset-0 bg-gradient-to-r from-obsidian/90 via-obsidian/50 to-obsidian/10" />
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian/80 via-transparent to-transparent" />
          <div className="container-luxe relative flex h-full flex-col justify-end pb-16 md:pb-24">
            <div className="grid items-end gap-8 md:grid-cols-12">
              <div className="md:col-span-7">
                <p className="eyebrow mb-5">
                  {String(i + 1).padStart(2, "0")} · {p.kicker}
                </p>
                <h3 className="font-serif text-5xl font-light leading-[0.95] md:text-8xl">{p.title}</h3>
              </div>
              <p className="max-w-md text-base leading-relaxed text-stone md:col-span-4 md:col-start-9">{p.body}</p>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

function DayStrip() {
  const section = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    return safeMatchMedia("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      const el = track.current!;
      const distance = () => el.scrollWidth - window.innerWidth;
      gsap.to(el, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: section.current,
          start: "top top",
          end: () => `+=${distance()}`,
          scrub: 1,
          pin: true,
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      });
    });
  }, []);

  return (
    <div ref={section} className="relative overflow-hidden bg-obsidian md:h-[100svh]">
      <div className="flex h-full flex-col justify-center py-24 md:py-0">
        <div className="container-luxe mb-10 flex items-end justify-between gap-6 md:mb-14">
          <div>
            <p className="eyebrow mb-5">A day at Urban Nova</p>
            <h3 className="font-serif text-4xl font-light md:text-6xl">
              Your schedule. <span className="serif-italic text-champagne">Our rhythm.</span>
            </h3>
          </div>
          <p className="label hidden md:block">Scroll to glide →</p>
        </div>
        <div
          ref={track}
          className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-[clamp(1.25rem,4vw,4rem)] will-change-transform md:w-max md:snap-none md:gap-6 md:overflow-visible"
        >
          {DAY.map((d, i) => (
            <figure key={d.time} className="group relative h-[58svh] w-[78vw] shrink-0 snap-start overflow-hidden md:h-[60svh] md:w-[34vw]">
              <BlurImage
                src={d.image}
                alt={d.alt}
                fill
                sizes="(min-width: 768px) 34vw, 78vw"
                className="object-cover transition-transform duration-[1600ms] ease-luxe group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-obsidian/10 to-transparent" />
              <figcaption className="absolute inset-x-0 bottom-0 p-6">
                <p className="font-serif text-5xl font-light text-champagne md:text-6xl">{d.time}</p>
                <p className="mt-2 text-sm uppercase tracking-[0.2em] text-alabaster/85">{d.title}</p>
              </figcaption>
              <span className="absolute right-5 top-5 text-xs tracking-[0.2em] text-alabaster/60">
                {String(i + 1).padStart(2, "0")}
              </span>
            </figure>
          ))}
          <div className="flex w-[60vw] shrink-0 items-center md:w-[26vw]">
            <p className="font-serif text-3xl font-light italic leading-snug text-stone md:text-4xl">
              Everything arranged. <br /> Nothing imposed.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Amenities() {
  return (
    <section id="experience" aria-labelledby="experience-title" className="relative">
      <div className="container-luxe py-24 md:py-36">
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <p className="eyebrow mb-6">04 — The experience</p>
            <LineReveal
              id="experience-title"
              className="font-serif text-headline font-light"
              lines={["Hotel discipline.", <span key="b" className="serif-italic text-champagne">Home instincts.</span>]}
            />
          </div>
          <FadeUp className="text-base leading-relaxed text-stone md:col-span-4 md:col-start-9">
            Five standards, held in every studio, every stay. The details guests write to us about.
          </FadeUp>
        </div>
      </div>
      <PerkPanels />
      <DayStrip />
    </section>
  );
}
