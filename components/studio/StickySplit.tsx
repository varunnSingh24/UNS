"use client";

import { Expand } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ClipReveal } from "@/components/motion/ClipReveal";
import { BlurImage } from "@/components/ui/blur-image";
import type { StudioImage } from "@/lib/studios";
import { isPortrait, isSmallPhoto, photoAspect } from "@/lib/photos";
import { cn } from "@/lib/utils";

type Cell = { img: StudioImage; index: number };

/**
 * Rows for the gallery. Landscape photos get a row of their own; portrait and low-resolution ones share
 * a row, each as wide as its own shape asks for, so heights line up and nothing is ever cropped.
 */
function toRows(images: StudioImage[]): Cell[][] {
  const share = (img: StudioImage, i: number) => i > 0 && (isPortrait(img.src) || isSmallPhoto(img.src));
  const rows: Cell[][] = [];
  for (let i = 0; i < images.length; i++) {
    const row: Cell[] = [{ img: images[i], index: i }];
    if (share(images[i], i) && images[i + 1]) row.push({ img: images[i + 1], index: ++i });
    rows.push(row);
  }
  return rows;
}

/**
 * Split screen: a sticky information panel on one side, a vertical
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
  const rows = toRows(images);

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

      <div className={cn("flex flex-col gap-8 md:col-span-7 md:gap-9", reverse && "md:order-1 md:col-start-1 md:row-start-1")}>
        {rows.map((row) => (
          <div key={row[0].index} className="flex gap-x-5 gap-y-8 max-md:flex-col md:gap-x-6">
            {row.map(({ img, index: i }) => (
              <figure
                key={img.src}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                data-index={i}
                className="group relative min-w-0 md:basis-0"
                style={{ flexGrow: photoAspect(img.src) }}
              >
                <div className="relative w-full" style={{ aspectRatio: photoAspect(img.src) }}>
                  <ClipReveal direction={i % 2 ? "left" : "up"} className="h-full w-full">
                    <BlurImage src={img.src} alt={img.alt} fill sizes={row.length > 1 ? "(min-width: 768px) 34vw, 100vw" : "(min-width: 768px) 58vw, 100vw"} className="object-cover" />
                  </ClipReveal>
                  {onOpen && (
                    <button
                      type="button"
                      onClick={() => onOpen(i)}
                      data-cursor="Expand"
                      className="absolute inset-0 z-10 cursor-zoom-in"
                      aria-label={`Open full-screen: ${img.caption}`}
                    >
                      <span className="absolute right-3 top-3 grid size-10 place-items-center bg-obsidian/85 opacity-0 transition-opacity duration-500 group-hover:opacity-100 max-md:opacity-100">
                        <Expand className="size-4" strokeWidth={1.25} />
                      </span>
                    </button>
                  )}
                </div>
                <figcaption className="mt-3 flex items-baseline justify-between gap-4 text-xs text-ash">
                  <span className="font-serif text-lg italic leading-snug text-stone">{img.caption}</span>
                  {row.length === 1 && (
                    <span className="shrink-0 tracking-[0.2em]">
                      {String(i + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
                    </span>
                  )}
                </figcaption>
              </figure>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
