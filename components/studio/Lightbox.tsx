"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion } from "motion/react";
import { useCallback, useEffect } from "react";
import { useVelocityLean } from "@/components/motion/VelocityTilt";
import { BlurImage } from "@/components/ui/blur-image";
import { isSmallPhoto } from "@/lib/photos";
import { originFromLastPress } from "@/lib/pointer-origin";
import type { StudioImage } from "@/lib/studios";
import { cn } from "@/lib/utils";

/** One photo. While it's dragged it tilts in the direction of the swipe, harder the faster it goes. */
function Slide({ img, go }: { img: StudioImage; go: (delta: number) => void }) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const rotate = useVelocityLean(x, 5, 2000);
  return (
    <motion.figure
      className="absolute inset-0 px-4 md:px-24"
      style={{ x, rotate: reduce ? 0 : rotate }}
      initial={{ opacity: 0, scale: 1.04 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.2}
      onDragEnd={(_, info) => {
        if (info.offset.x < -80) go(1);
        if (info.offset.x > 80) go(-1);
      }}
    >
      <div className={cn("relative mx-auto h-full w-full", isSmallPhoto(img.src) && "max-w-[880px]")}>
        <BlurImage src={img.src} alt={img.alt} fill sizes="100vw" quality={82} className="object-contain" draggable={false} />
      </div>
      <figcaption className="absolute inset-x-0 -bottom-1 text-center font-serif text-lg italic text-stone">{img.caption}</figcaption>
    </motion.figure>
  );
}

/** Full-screen gallery with keyboard, swipe and thumbnail navigation. It opens out of the photo that was tapped. */
export function Lightbox({
  images,
  index,
  onIndex,
  onClose,
  title,
}: {
  images: StudioImage[];
  index: number | null;
  onIndex: (i: number) => void;
  onClose: () => void;
  title: string;
}) {
  const open = index !== null;
  const go = useCallback(
    (delta: number) => {
      if (index === null) return;
      onIndex((index + delta + images.length) % images.length);
    },
    [index, images.length, onIndex]
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, go]);

  const img = index !== null ? images[index] : null;

  return (
    <DialogPrimitive.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-[80] bg-obsidian/97 data-[state=open]:animate-[fadeIn_.4s_ease] data-[state=closed]:animate-[fadeOut_.25s_ease-in_forwards]" />
        <DialogPrimitive.Content
          ref={originFromLastPress}
          data-lenis-prevent
          className="fixed inset-0 z-[81] flex flex-col outline-none data-[state=open]:animate-[dialogIn_.55s_var(--ease-luxe)] data-[state=closed]:animate-[dialogOut_.25s_ease-in_forwards]"
          aria-describedby={undefined}
        >
          <DialogPrimitive.Title className="sr-only">{title} gallery</DialogPrimitive.Title>
          <div className="flex items-center justify-between px-5 py-4 md:px-8">
            <p className="label">
              {title} · <span className="text-alabaster">{String((index ?? 0) + 1).padStart(2, "0")}</span> / {String(images.length).padStart(2, "0")}
            </p>
            <DialogPrimitive.Close className="grid size-11 place-items-center text-stone transition-colors hover:text-champagne">
              <X className="size-5" strokeWidth={1.25} />
              <span className="sr-only">Close gallery</span>
            </DialogPrimitive.Close>
          </div>

          <div className="relative flex-1">
            <AnimatePresence initial={false} mode="popLayout">
              {img && <Slide key={img.src} img={img} go={go} />}
            </AnimatePresence>
            <button
              type="button"
              onClick={() => go(-1)}
              className="glass absolute left-4 top-1/2 z-10 hidden size-12 -translate-y-1/2 place-items-center transition-colors hover:text-champagne md:grid"
              aria-label="Previous photo"
            >
              <ChevronLeft className="size-5" strokeWidth={1.25} />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              className="glass absolute right-4 top-1/2 z-10 hidden size-12 -translate-y-1/2 place-items-center transition-colors hover:text-champagne md:grid"
              aria-label="Next photo"
            >
              <ChevronRight className="size-5" strokeWidth={1.25} />
            </button>
          </div>

          <div className="no-scrollbar flex gap-2 overflow-x-auto px-5 py-5 [&>:first-child]:ml-auto [&>:last-child]:mr-auto">
            {images.map((im, i) => (
              <button
                key={im.src}
                type="button"
                onClick={() => onIndex(i)}
                className={cn(
                  "relative h-14 w-20 shrink-0 overflow-hidden transition-opacity duration-300",
                  i === index ? "opacity-100 outline outline-1 outline-offset-2 outline-champagne" : "opacity-40 hover:opacity-80"
                )}
                aria-label={`Show photo ${i + 1}: ${im.caption}`}
              >
                <BlurImage src={im.src} alt="" fill sizes="80px" className="object-cover" />
              </button>
            ))}
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
