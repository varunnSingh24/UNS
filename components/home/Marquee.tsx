import { ScrollSkew } from "@/components/motion/VelocityTilt";

const WORDS = ["Lodha Belmondo", "Vishal Nagar", "Hotel-grade linen", "Concierge, any hour", "300 Mbps fibre", "Nine residences", "Book direct"];

/** Slow editorial ribbon (pure CSS) that leans with the speed of the page scroll. Both stop for reduced motion. */
export function Marquee() {
  const row = (
    <ul className="flex shrink-0 items-center" aria-hidden>
      {WORDS.map((w, i) => (
        <li key={w} className="flex items-center">
          <span
            className={
              i % 2
                ? "serif-italic px-8 text-[clamp(2.4rem,6vw,5.5rem)] font-light text-champagne"
                : "px-8 font-serif text-[clamp(2.4rem,6vw,5.5rem)] font-light text-transparent [-webkit-text-stroke:1px_rgba(246,244,240,0.45)]"
            }
          >
            {w}
          </span>
          <span className="size-2 rotate-45 bg-champagne/60" />
        </li>
      ))}
    </ul>
  );
  return (
    <section aria-label="Urban Nova Stays at a glance" className="overflow-hidden border-y border-alabaster/10 py-10 md:py-14">
      <p className="sr-only">{WORDS.join(", ")}</p>
      <ScrollSkew>
        <div className="flex w-max animate-marquee hover:[animation-play-state:paused] motion-reduce:animate-none">
          {row}
          {row}
        </div>
      </ScrollSkew>
    </section>
  );
}
