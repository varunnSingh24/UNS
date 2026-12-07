"use client";

import { useEffect } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useIntro } from "./IntroContext";
import { useLenis } from "./SmoothScroll";

declare global {
  interface Window {
    /** Set by the inline script in the root layout: the `#section` the page was opened on. */
    __unsHash?: string;
  }
}

/**
 * Opening the site on a section link (`/#stories`) makes the browser jump deep into the page before any
 * scroll animation exists, and GSAP's ScrollTrigger can throw when its triggers are created at that depth.
 * So the root layout lifts the hash off the URL before first paint (see app/layout.tsx), the page sets up
 * its animations from the top, and this component then glides to the section and puts the hash back.
 * It waits for the opening sequence, so first-time visitors still see it.
 */
export function HashRestore() {
  const { introDone } = useIntro();
  const lenis = useLenis();

  useEffect(() => {
    const hash = window.__unsHash;
    if (!hash) return;
    // Only the homepage has an opening sequence; elsewhere (or once it's over) go straight to the section.
    if (!introDone && document.querySelector("[data-intro-overlay]")) return;

    const timers: number[] = [];
    let tries = 0;
    let touched = false;
    const touch = () => {
      touched = true;
    };
    const events = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
    events.forEach((e) => window.addEventListener(e, touch, { passive: true, once: true }));

    const attempt = () => {
      let target: HTMLElement | null = null;
      try {
        target = document.querySelector<HTMLElement>(hash);
      } catch {}
      // Streamed pages can still be arriving: wait up to ~4 seconds for the section to exist.
      if (!target && ++tries < 40) {
        timers.push(window.setTimeout(attempt, 100));
        return;
      }
      delete window.__unsHash;
      history.replaceState(history.state, "", location.pathname + location.search + hash);
      if (!target) return;
      const el = target;
      const go = () => {
        if (lenis) lenis.scrollTo(el, { offset: -80, immediate: true });
        else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 80 });
      };
      try {
        ScrollTrigger.refresh();
      } catch {}
      go();
      // The page keeps growing as images and sections finish loading, which moves the target.
      // Like a browser's own anchor scrolling, keep correcting for a moment, unless the visitor takes over.
      [300, 800, 1500, 2500].forEach((ms) =>
        timers.push(
          window.setTimeout(() => {
            if (!touched && Math.abs(el.getBoundingClientRect().top - 80) > 4) go();
          }, ms)
        )
      );
    };
    timers.push(window.setTimeout(attempt, 120));
    return () => {
      timers.forEach(window.clearTimeout);
      events.forEach((e) => window.removeEventListener(e, touch));
    };
  }, [introDone, lenis]);

  return null;
}
