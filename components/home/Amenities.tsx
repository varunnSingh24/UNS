"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLayoutEffect, useRef } from "react";
import { Parallax } from "@/components/motion/Parallax";
import { FadeUp, LineReveal } from "@/components/motion/Reveal";
import { BlurImage } from "@/components/ui/blur-image";
import { AMENITY_IMAGES } from "@/lib/studios";
import { safeMatchMedia } from "@/lib/safe-gsap";

gsap.registerPlugin(ScrollTrigger);

const PERKS = [
  {
    title: "Hotel-grade linens",
    kicker: "Sleep",
    body: "Four-hundred-thread-count Egyptian cotton, goose-down alternative duvets and a pillow menu. Pressed, never folded from a dryer.",
    image: AMENITY_IMAGES.linens,
    alt: "Crisp white bed linen in soft morning light",
  },
  {
    title: "24 / 7 digital check-in",
    kicker: "Arrive",
    body: "Your smart-lock PIN arrives on WhatsApp the morning you check in. Walk in at midnight or at noon. No desk, no queue, no paperwork.",
    image: AMENITY_IMAGES.checkin,
    alt: "A modern residence glowing warmly at dusk",
  },
  {
    title: "300 Mbps fibre",
    kicker: "Work",
    body: "A dedicated line in every studio with mesh coverage and a real desk. Back-up power keeps you online through monsoon outages.",
    image: AMENITY_IMAGES.wifi,
    alt: "A calm, minimal workspace with a large desk",
  },
  {
    title: "Curated interiors",
    kicker: "Live",
    body: "Each studio is designed by a different architect-led studio, furnished with Indian craft and finished with art you'd want at home.",
    image: AMENITY_IMAGES.interiors,
    alt: "A beautifully composed living room with considered furniture",
  },
  {
    title: "Discreet housekeeping",
    kicker: "Rest",
    body: "Daily, twice-weekly or weekly, on your schedule. Fresh linen, restocked pantry and a turned-down bed, arranged around your day.",
    image: AMENITY_IMAGES.housekeeping,
    alt: "Soft linen curtains drifting in a breeze",
  },
];

const DAY = [
  { time: "07:00", title: "Pour-over on the terrace", image: AMENITY_IMAGES.coffee, alt: "Two cups of coffee on a wooden table" },
  { time: "09:30", title: "Deep work, uninterrupted", image: AMENITY_IMAGES.wifi, alt: "A quiet workspace by the window" },
  { time: "13:00", title: "Laps before lunch", image: AMENITY_IMAGES.pool, alt: "A resort pool at blue hour" },
  { time: "17:30", title: "An hour at the spa", image: AMENITY_IMAGES.spa, alt: "Folded towels and spa essentials" },
  { time: "19:00", title: "Golf course at dusk", image: "https://images.unsplash.com/photo-1587174486073-ae5e5cff23aa", alt: "A golf green in evening light" },
  { time: "22:00", title: "Turned down, lights low", image: AMENITY_IMAGES.linens, alt: "A made bed with soft bedside light" },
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
