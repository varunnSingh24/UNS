import gsap from "gsap";

/**
 * Runs a GSAP / ScrollTrigger setup so that a failure can never take the page down.
 * Scroll animations are decoration: if one throws (GSAP can on unusual load timings),
 * we log it, skip the effect and leave the content as plain, readable layout.
 * Returns the cleanup function for the effect.
 */
export function safeContext(setup: () => void): () => void {
  const ctx = gsap.context(() => {});
  try {
    ctx.add(setup);
  } catch (err) {
    console.warn("[motion] animation skipped:", err);
  }
  return () => {
    try {
      ctx.revert();
    } catch {}
  };
}

/** Same, for responsive (matchMedia) setups. */
export function safeMatchMedia(query: string, setup: () => void): () => void {
  let mm: gsap.MatchMedia | undefined;
  try {
    mm = gsap.matchMedia();
    mm.add(query, setup);
  } catch (err) {
    console.warn("[motion] animation skipped:", err);
  }
  return () => {
    try {
      mm?.revert();
    } catch {}
  };
}
