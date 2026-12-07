"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { createContext, Suspense, useContext, useEffect, useRef, useState } from "react";

gsap.registerPlugin(ScrollTrigger);

const LenisContext = createContext<Lenis | null>(null);
export const useLenis = () => useContext(LenisContext);

/**
 * Lenis drives inertial scrolling and feeds GSAP's ticker so every
 * ScrollTrigger reads the same smoothed position. Disabled for reduced motion;
 * touch devices keep native scrolling (Lenis default), so mobile never lags.
 */
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const instance = new Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4), anchors: { offset: -80 } });
    instance.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the instance only exists after mount
    setLenis(instance);
    return () => {
      gsap.ticker.remove(tick);
      instance.destroy();
      setLenis(null);
    };
  }, []);

  return (
    <LenisContext.Provider value={lenis}>
      {children}
      {/* Reads the URL, so it sits in Suspense: pages with unpredictable URLs (private review links) need that. */}
      <Suspense fallback={null}>
        <RouteScrollReset lenis={lenis} />
      </Suspense>
    </LenisContext.Provider>
  );
}

/** On route change: jump to the top (or the hash target) and re-measure scroll triggers. */
function RouteScrollReset({ lenis }: { lenis: Lenis | null }) {
  const pathname = usePathname();
  // Act only when the path really changes. The first load is handled by HashRestore, and Lenis becoming
  // ready must not count as a navigation (it used to scroll back to the top just after an anchor jump).
  const lastPath = useRef(pathname);

  useEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    const hash = window.location.hash;
    const jump = window.setTimeout(() => {
      const target = hash ? document.querySelector<HTMLElement>(hash) : null;
      if (target) {
        if (lenis) lenis.scrollTo(target, { offset: -80, immediate: true });
        else window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 80 });
      } else {
        lenis?.scrollTo(0, { immediate: true });
      }
      try {
        ScrollTrigger.refresh();
      } catch (err) {
        console.warn("[motion] refresh skipped:", err);
      }
    }, 30);
    return () => window.clearTimeout(jump);
  }, [pathname, lenis]);

  return null;
}
