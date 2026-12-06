"use client";

import { motion, useAnimationControls } from "motion/react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

const curtain = [0.77, 0, 0.175, 1] as const;

/**
 * Page-to-page curtain: on an internal link click the screen closes in
 * champagne then obsidian, the route changes underneath, and the curtain
 * lifts. Same-page anchors, new tabs and modified clicks are left alone.
 */
export function RouteTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const back = useAnimationControls();
  const front = useAnimationControls();
  const pending = useRef<string | null>(null);
  const busy = useRef(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    async function onClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.hasAttribute("download") || a.dataset.noTransition !== undefined) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname.startsWith("/api/")) return;
      if (url.pathname.startsWith("/admin") || location.pathname.startsWith("/admin")) return; // the desk stays snappy
      if (url.pathname === location.pathname) return; // same page: let anchors scroll

      e.preventDefault();
      // Moving within the site: the opening sequence is for first arrivals only.
      document.documentElement.dataset.intro = "seen";
      if (busy.current) return;
      busy.current = true;
      pending.current = url.pathname;

      await Promise.all([
        back.start({ clipPath: "inset(0% 0% 0% 0%)", transition: { duration: 0.6, ease: curtain } }),
        front.start({ clipPath: "inset(0% 0% 0% 0%)", transition: { duration: 0.6, ease: curtain, delay: 0.1 } }),
      ]);
      router.push(url.pathname + url.search + url.hash);
      // Safety net: never leave the curtain down if navigation stalls.
      window.setTimeout(() => pending.current && reveal(), 4000);
    }

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  async function reveal() {
    pending.current = null;
    // Give the new page a beat to paint (timer, not rAF: rAF pauses in background tabs).
    await new Promise((r) => setTimeout(r, 60));
    await Promise.all([
      front.start({ clipPath: "inset(0% 0% 100% 0%)", transition: { duration: 0.75, ease: curtain } }),
      back.start({ clipPath: "inset(0% 0% 100% 0%)", transition: { duration: 0.75, ease: curtain, delay: 0.12 } }),
    ]);
    // Reset below the screen, ready for the next wipe up.
    back.set({ clipPath: "inset(100% 0% 0% 0%)" });
    front.set({ clipPath: "inset(100% 0% 0% 0%)" });
    busy.current = false;
  }

  // The new route has rendered under the curtain: lift it.
  useEffect(() => {
    if (pending.current && pathname === pending.current) reveal();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[85]">
      <motion.div className="absolute inset-0 bg-champagne" initial={{ clipPath: "inset(100% 0% 0% 0%)" }} animate={back} />
      <motion.div className="absolute inset-0 flex items-center justify-center bg-obsidian" initial={{ clipPath: "inset(100% 0% 0% 0%)" }} animate={front}>
        <span className="font-serif text-[clamp(1.6rem,3vw,2.4rem)] font-light uppercase tracking-[0.34em] text-alabaster/90">Urban Nova</span>
      </motion.div>
    </div>
  );
}
