"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useRef, useState } from "react";
import { FadeUp } from "@/components/motion/Reveal";
import { useStripTilt } from "@/components/motion/VelocityTilt";
import { BlurImage } from "@/components/ui/blur-image";
import { photoAspect } from "@/lib/photos";
import type { Location } from "@/lib/studios";
import { Lightbox } from "./Lightbox";

/** A film strip of the surroundings: township grounds, or places around the corner. */
export function LocationGallery({ location }: { location: Location }) {
  const track = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  // The photos turn a little, like pages, while the strip is swiped, and settle flat when it stops.
  const reduce = useReducedMotion();
  const rotateY = useStripTilt(track);
  const slide = (dir: 1 | -1) => track.current?.scrollBy({ left: dir * track.current.clientWidth * 0.7, behavior: "smooth" });

  return (
    <div className="pb-24 md:pb-32">
      <div className="container-luxe mb-8 flex items-end justify-between gap-6">
        <h3 className="font-serif text-3xl font-light md:text-4xl">{location.galleryTitle}</h3>
        <div className="flex gap-2 max-md:hidden">
          {([-1, 1] as const).map((dir) => (
            <button
              key={dir}
              type="button"
              onClick={() => slide(dir)}
              aria-label={dir < 0 ? "Earlier photos" : "More photos"}
              className="grid size-11 place-items-center border border-alabaster/15 text-stone transition-colors hover:border-champagne hover:text-champagne"
            >
              {dir < 0 ? <ArrowLeft className="size-4" strokeWidth={1.25} /> : <ArrowRight className="size-4" strokeWidth={1.25} />}
            </button>
          ))}
        </div>
      </div>
      <FadeUp>
        <ul
          ref={track}
          className="no-scrollbar flex snap-x gap-4 overflow-x-auto scroll-px-[clamp(1.25rem,4vw,4rem)] px-[clamp(1.25rem,4vw,4rem)] md:gap-5"
        >
          {location.gallery.map((img, i) => (
            <motion.li key={img.src} className="shrink-0 snap-start" style={reduce ? undefined : { rotateY, transformPerspective: 1000 }}>
              <button type="button" onClick={() => setOpen(i)} data-cursor="Expand" aria-label={`Open full-screen: ${img.caption}`} className="group block text-left">
                <span
                  className="relative block h-[240px] max-w-[84vw] overflow-hidden bg-obsidian-2 md:h-[360px]"
                  style={{ aspectRatio: photoAspect(img.src) }}
                >
                  <BlurImage
                    src={img.src}
                    alt={img.alt}
                    fill
                    sizes="(min-width: 768px) 640px, 84vw"
                    className="object-cover transition-transform duration-[1400ms] ease-luxe group-hover:scale-[1.04]"
                  />
                </span>
                <span className="mt-3 block font-serif text-lg italic text-stone">{img.caption}</span>
              </button>
            </motion.li>
          ))}
        </ul>
      </FadeUp>
      <Lightbox images={location.gallery} index={open} onIndex={setOpen} onClose={() => setOpen(null)} title={location.name} />
    </div>
  );
}
