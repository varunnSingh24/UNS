"use client";

import { Expand } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ClipReveal } from "@/components/motion/ClipReveal";
import { BlurImage } from "@/components/ui/blur-image";
import type { StudioImage } from "@/lib/studios";
import { cn } from "@/lib/utils";

/**
 * Split screen: a sticky information panel on one side, a vertical full-bleed
 * gallery on the other. The panel receives the index of the photo in view.
 */
export function StickySplit({
  images,
  renderPanel,
  onOpen,
  reverse = false,
  panelClassName,
}: {
  images: StudioImage[];
  renderPanel: (active: number) => React.ReactNode;
  onOpen?: (index: number) => void;
  reverse?: boolean;
  panelClassName?: string;
}) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" }
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [images.length]);

  return (
    <div className="grid gap-10 md:grid-cols-12 md:gap-12">
      <div
        className={cn(
          "md:sticky md:top-24 md:col-span-5 md:flex md:h-[calc(100svh-7.5rem)] md:flex-col",
          reverse && "md:order-2 md:col-start-8",
          panelClassName
        )}
      >
        {renderPanel(active)}
      </div>

      <div className={cn("space-y-4 md:col-span-7 md:space-y-6", reverse && "md:order-1 md:col-start-1 md:row-start-1")}>
        {images.map((img, i) => (
          <figure
            key={img.src}
            ref={(el) => {
              refs.current[i] = el;
            }}
            data-index={i}
            className="group relative"
          >
            <ClipReveal direction={i % 2 ? "left" : "up"} className="aspect-[4/5] w-full md:aspect-auto md:h-[86svh]">
              <BlurImage src={img.src} alt={img.alt} fill sizes="(min-width: 768px) 58vw, 100vw" className="object-cover" />
            </ClipReveal>
            {onOpen && (
              <button
                type="button"
                onClick={() => onOpen(i)}
                data-cursor="Expand"
                className="absolute inset-0 z-10 cursor-zoom-in"
                aria-label={`Open full-screen: ${img.caption}`}
              >
                <span className="glass absolute right-4 top-4 grid size-11 place-items-center opacity-0 transition-opacity duration-500 group-hover:opacity-100 max-md:opacity-100">
                  <Expand className="size-4" strokeWidth={1.25} />
                </span>
              </button>
            )}
            <figcaption className="mt-3 flex items-baseline justify-between text-xs text-ash md:absolute md:inset-x-0 md:bottom-0 md:m-0 md:bg-gradient-to-t md:from-obsidian/80 md:to-transparent md:p-6 md:pt-16 md:text-alabaster/80">
              <span className="font-serif text-base italic md:text-lg">{img.caption}</span>
              <span className="tracking-[0.2em]">
                {String(i + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
