import { BadgeCheck, Receipt, ShieldCheck, Zap } from "lucide-react";
import { FadeUp, LineReveal } from "@/components/motion/Reveal";

// PLACEHOLDER CONTENT — replace with real, verified guest reviews (with the
// guests' permission) before launch. Do not publish these as genuine reviews.
const STORIES = [
  {
    quote: "The quietest week of work I've had in years. The desk, the light, the coffee left out on the first morning. They thought of everything before I did.",
    name: "Aarav M.",
    role: "Founder, Bengaluru",
    stay: "The Atelier · 9 nights",
  },
  {
    quote: "We came for a weekend and stayed four nights. Waking up to the fairway, then a walk to the spa. It felt like a resort without any of the noise.",
    name: "Priya & Rohan S.",
    role: "Mumbai",
    stay: "The Fairway Suite · 4 nights",
  },
  {
    quote: "I've lived out of corporate apartments for a decade. This is the first one that felt designed rather than furnished. The concierge on WhatsApp is a genuine luxury.",
    name: "Daniel K.",
    role: "Programme Director, Hinjewadi",
    stay: "The Linden · 6 weeks",
  },
];

// Confirm these policies with operations before launch (rate-match terms, fee policy).
const PROMISE = [
  { icon: Receipt, title: "Best Rate Guaranteed", body: "Find the same studio for less elsewhere and we'll match it, plus a late checkout on us." },
  { icon: Zap, title: "Instant Confirmation", body: "Your reference, receipt and arrival notes land on WhatsApp and email the moment you pay." },
  { icon: ShieldCheck, title: "Zero Hidden Fees", body: "The total you see includes GST. No cleaning fee, no service fee, no surprises at checkout." },
];

export function Trust() {
  return (
    <section aria-labelledby="stories-title" className="relative border-t border-alabaster/10">
      {/* Direct booking promise */}
      <div id="promise" className="border-b border-alabaster/10 bg-obsidian-2">
        <ul className="container-luxe grid divide-y divide-alabaster/10 md:grid-cols-3 md:divide-x md:divide-y-0">
          {PROMISE.map((p, i) => (
            <FadeUp as="li" key={p.title} delay={i * 0.08} className="flex gap-5 py-10 md:px-10 md:py-14 md:first:pl-0 md:last:pr-0">
              <p.icon className="mt-1 size-6 shrink-0 text-champagne" strokeWidth={1} />
              <div>
                <h3 className="text-[0.75rem] font-medium uppercase tracking-[0.24em]">{p.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-stone">{p.body}</p>
              </div>
            </FadeUp>
          ))}
        </ul>
      </div>

      {/* Guest stories */}
      <div id="stories" className="container-luxe py-24 md:py-36">
        <div className="mb-16 grid gap-8 md:mb-24 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <p className="eyebrow mb-6">05 — Guest stories</p>
            <LineReveal
              id="stories-title"
              className="font-serif text-headline font-light"
              lines={["In their words.", <span key="b" className="serif-italic text-champagne">Not ours.</span>]}
            />
          </div>
          {/* PLACEHOLDER — replace with your real aggregate rating and its source. */}
          <FadeUp className="md:col-span-4 md:col-start-9">
            <div className="flex items-end gap-5">
              <p className="font-serif text-7xl font-light leading-none text-champagne">4.9</p>
              <div className="pb-2">
                <p className="text-sm tracking-[0.3em] text-champagne" aria-hidden>★★★★★</p>
                <p className="mt-1 text-xs uppercase tracking-[0.2em] text-ash">Average guest rating</p>
              </div>
            </div>
          </FadeUp>
        </div>

        <ul className="grid gap-px bg-alabaster/10 md:grid-cols-3">
          {STORIES.map((s, i) => (
            <FadeUp as="li" key={s.name} delay={i * 0.1} className="flex flex-col justify-between gap-12 bg-obsidian p-8 md:p-10">
              <blockquote>
                <span className="block font-serif text-7xl leading-[0.5] text-champagne/50" aria-hidden>
                  &ldquo;
                </span>
                <p className="mt-4 font-serif text-2xl font-light leading-snug text-alabaster/90">{s.quote}</p>
              </blockquote>
              <footer className="border-t border-alabaster/10 pt-6">
                <p className="text-sm font-medium">{s.name}</p>
                <p className="mt-1 text-xs text-ash">{s.role}</p>
                <p className="mt-4 inline-flex items-center gap-2 text-[0.62rem] uppercase tracking-[0.2em] text-champagne">
                  <BadgeCheck className="size-3.5" strokeWidth={1.5} /> Verified stay · {s.stay}
                </p>
              </footer>
            </FadeUp>
          ))}
        </ul>
      </div>
    </section>
  );
}
