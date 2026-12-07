import { Receipt, ShieldCheck, Zap } from "lucide-react";
import { FadeUp } from "@/components/motion/Reveal";

// Confirm these policies with operations before launch (rate-match terms, fee policy).
const PROMISE = [
  { icon: Receipt, title: "Best Rate Guaranteed", body: "Find the same studio for less elsewhere and we'll match it, plus a late checkout on us." },
  { icon: Zap, title: "Instant Confirmation", body: "Your reference, receipt and arrival notes land on WhatsApp and email the moment you pay." },
  { icon: ShieldCheck, title: "Zero Hidden Fees", body: "The total you see includes GST. No cleaning fee, no service fee, no surprises at checkout." },
];

/** The direct-booking guarantee strip. */
export function Trust() {
  return (
    <section id="promise" aria-label="Our direct booking promise" className="border-y border-alabaster/10 bg-obsidian-2">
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
    </section>
  );
}
