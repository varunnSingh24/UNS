"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Magnetic } from "@/components/motion/Magnetic";
import { ScrollProgress } from "@/components/motion/ScrollProgress";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Wordmark } from "./Wordmark";

const LINKS = [
  { label: "Residences", href: "/#collection" },
  { label: "Locations", href: "/#locations" },
  { label: "Experience", href: "/#experience" },
  { label: "Concierge", href: "#concierge" },
];

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const onCheckout = pathname.startsWith("/book/");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[transform,background-color,border-color,backdrop-filter] duration-700 ease-luxe",
          scrolled ? "border-b border-alabaster/10 bg-obsidian/95 backdrop-blur-xl" : "border-b border-transparent bg-transparent"
        )}
      >
        <nav aria-label="Primary" className="container-luxe flex h-[76px] items-center justify-between gap-6">
          <Wordmark />

          {!onCheckout && (
            <ul className="hidden items-center gap-10 lg:flex">
              {LINKS.map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    className="group relative py-2 text-[0.7rem] font-medium uppercase tracking-[0.24em] text-alabaster/80 transition-colors hover:text-alabaster"
                  >
                    {l.label}
                    <span className="absolute inset-x-0 -bottom-0.5 h-px origin-right scale-x-0 bg-champagne transition-transform duration-500 ease-luxe group-hover:origin-left group-hover:scale-x-100" />
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <div className="flex items-center gap-3">
            {onCheckout ? (
              <span className="label hidden sm:inline">Secure direct booking</span>
            ) : (
              <Magnetic className="hidden sm:inline-flex">
                <Button asChild size="sm">
                  <Link href="/#collection">Book Your Stay</Link>
                </Button>
              </Magnetic>
            )}
            {!onCheckout && (
              <button
                type="button"
                onClick={() => setOpen((o) => !o)}
                aria-expanded={open}
                aria-controls="mobile-menu"
                className="relative grid size-11 place-items-center lg:hidden"
              >
                <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
                <span className={cn("absolute h-px w-6 bg-alabaster transition-transform duration-500", open ? "rotate-45" : "-translate-y-1")} />
                <span className={cn("absolute h-px w-6 bg-alabaster transition-transform duration-500", open ? "-rotate-45" : "translate-y-1")} />
              </button>
            )}
          </div>
        </nav>
        {scrolled && <ScrollProgress />}
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="fixed inset-0 z-40 flex flex-col justify-between bg-obsidian px-6 pb-10 pt-28 lg:hidden"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.8, ease: [0.77, 0, 0.175, 1] }}
          >
            <ul className="space-y-2">
              {LINKS.map((l, i) => (
                <motion.li
                  key={l.label}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 + i * 0.07, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Link href={l.href} onClick={() => setOpen(false)} className="block font-serif text-5xl font-light leading-tight text-alabaster">
                    {l.label}
                  </Link>
                </motion.li>
              ))}
            </ul>
            <Button asChild size="lg" className="w-full">
              <Link href="/#collection" onClick={() => setOpen(false)}>
                Book Your Stay
              </Link>
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
