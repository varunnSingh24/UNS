import { FadeUp } from "@/components/motion/Reveal";

/** A quiet typographic beat between the hero and the locations. */
export function Manifesto({ hostedStays = 0 }: { hostedStays?: number }) {
  return (
    <section className="container-luxe py-24 md:py-40">
      <div className="grid gap-10 md:grid-cols-12">
        <p className="eyebrow md:col-span-3">Urban Nova Stays</p>
        <FadeUp className="md:col-span-9">
          <p className="font-serif text-[clamp(1.9rem,3.6vw,3.6rem)] font-light leading-[1.15] text-alabaster/90">
            Nine residences, each drawn by an architect, dressed like a suite and run with the quiet precision of a
            great hotel. <span className="serif-italic text-champagne">No lobby, no lanyard, no noise.</span> Just your
            own address in Pune, for a night or a season.
          </p>
        </FadeUp>
      </div>
      <dl className="mt-20 grid grid-cols-2 gap-y-10 border-t border-alabaster/10 pt-10 md:grid-cols-4">
        {[
          ["09", "Private studios"],
          ["02", "Pune addresses"],
          ["24/7", "WhatsApp concierge"],
          // A real count of completed stays replaces the static line once there are enough to mean something.
          hostedStays >= 5 ? [String(hostedStays), "Stays hosted"] : ["0", "Hidden fees"],
        ].map(([n, l], i) => (
          <FadeUp key={l} delay={i * 0.08}>
            <dt className="font-serif text-5xl font-light text-champagne md:text-6xl">{n}</dt>
            <dd className="mt-2 text-xs uppercase tracking-[0.22em] text-ash">{l}</dd>
          </FadeUp>
        ))}
      </dl>
    </section>
  );
}
