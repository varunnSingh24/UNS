import { FadeUp, LineReveal } from "@/components/motion/Reveal";
import { BlurImage } from "@/components/ui/blur-image";
import { TEAM } from "@/lib/team";

/** "Meet your hosts": renders only when real team members have been added in lib/team.ts. */
export function Hosts() {
  if (TEAM.length === 0) return null;
  return (
    <section id="hosts" aria-labelledby="hosts-title" className="border-t border-alabaster/10 bg-obsidian-2 py-24 md:py-36">
      <div className="container-luxe">
        <div className="mb-14 grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <p className="eyebrow mb-6">06 — Your hosts</p>
            <LineReveal id="hosts-title" className="font-serif text-headline font-light" lines={["The people", <span key="b" className="serif-italic text-champagne">behind the door.</span>]} />
          </div>
          <FadeUp className="text-base leading-relaxed text-stone md:col-span-4 md:col-start-9">
            When you message us, one of them answers. Say hello before you arrive.
          </FadeUp>
        </div>
        <ul className="grid gap-px bg-alabaster/10 md:grid-cols-3">
          {TEAM.map((m, i) => (
            <FadeUp as="li" key={m.name} delay={i * 0.08} className="flex flex-col gap-6 bg-obsidian-2 p-8">
              <div className="flex items-center gap-5">
                {m.photo ? (
                  <span className="relative size-20 shrink-0 overflow-hidden rounded-full">
                    <BlurImage src={m.photo} alt={m.name} fill sizes="80px" className="object-cover" />
                  </span>
                ) : (
                  <span className="grid size-20 shrink-0 place-items-center rounded-full border border-champagne/40 font-serif text-3xl text-champagne" aria-hidden>{m.name[0]}</span>
                )}
                <div>
                  <p className="font-serif text-2xl font-light">{m.name}</p>
                  <p className="label mt-1">{m.role}</p>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-stone">&ldquo;{m.note}&rdquo;</p>
              {m.languages && <p className="text-xs text-ash">Speaks {m.languages.join(", ")}</p>}
            </FadeUp>
          ))}
        </ul>
      </div>
    </section>
  );
}
