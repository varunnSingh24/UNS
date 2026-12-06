"use client";

import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useIntro } from "@/components/layout/IntroContext";
import { useLenis } from "@/components/layout/SmoothScroll";

export const INTRO_KEY = "uns:intro";

const ease = [0.22, 1, 0.36, 1] as const;
const curtain = [0.77, 0, 0.175, 1] as const;
const BRAND = "URBAN NOVA";
const HOLD_MS = 3400; // time on screen before the curtain lifts

/**
 * Opening sequence: the wordmark rises letter by letter, the tagline settles,
 * then two curtains (obsidian, then champagne) lift to reveal the homepage.
 * Plays once per browser session; the inline script in the root layout hides
 * it before first paint on repeat visits and for reduced-motion users.
 */
export function Intro() {
  const { setIntroDone } = useIntro();
  const lenis = useLenis();
  const [phase, setPhase] = useState<"pending" | "playing" | "exiting" | "gone">("pending");
  const exitTimer = useRef<number | undefined>(undefined);
  const count = useMotionValue(0);
  const percent = useTransform(count, (v) => String(Math.round(v)).padStart(3, "0"));
  const progress = useTransform(count, [0, 100], [0, 1]);

  // Decide on mount whether to play.
  useEffect(() => {
    if (document.documentElement.dataset.intro === "seen") {
      setIntroDone(true);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- decided from a pre-paint flag on <html>
      setPhase("gone");
      return;
    }
    window.scrollTo(0, 0);
    setPhase("playing");
    const counter = animate(count, 100, { duration: HOLD_MS / 1000 - 0.3, ease: [0.65, 0, 0.35, 1] });
    exitTimer.current = window.setTimeout(() => setPhase("exiting"), HOLD_MS);
    return () => {
      counter.stop();
      window.clearTimeout(exitTimer.current);
    };
  }, [count, setIntroDone]);

  // Freeze scrolling while the sequence plays.
  useEffect(() => {
    if (phase !== "playing") return;
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    return () => {
      lenis?.start();
      document.documentElement.style.overflow = "";
    };
  }, [phase, lenis]);

  // Hand over to the hero as the curtain starts to lift.
  useEffect(() => {
    if (phase !== "exiting") return;
    setIntroDone(true);
    try {
      sessionStorage.setItem(INTRO_KEY, "1");
    } catch {}
  }, [phase, setIntroDone]);

  function skip() {
    window.clearTimeout(exitTimer.current);
    count.set(100);
    setPhase("exiting");
  }

  if (phase === "gone") return null;
  const exiting = phase === "exiting";

  return (
    <div data-intro-overlay className="fixed inset-0 z-[90]" role="dialog" aria-label="Urban Nova Stays. Everything you need. Nothing you don't.">
      {/* Champagne under-curtain: lifts a beat after the obsidian one. */}
      <motion.div
        aria-hidden
        className="absolute inset-0 bg-champagne"
        initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
        animate={exiting ? { clipPath: "inset(0% 0% 100% 0%)" } : undefined}
        transition={{ duration: 1.15, ease: curtain, delay: 0.16 }}
        onAnimationComplete={() => exiting && setPhase("gone")}
      />

      <motion.div
        className="absolute inset-0 flex flex-col bg-obsidian"
        initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
        animate={exiting ? { clipPath: "inset(0% 0% 100% 0%)" } : undefined}
        transition={{ duration: 1.1, ease: curtain }}
      >
        {/* Top rail */}
        <motion.div
          className="container-luxe flex items-center justify-between pt-7 text-[0.62rem] uppercase tracking-[0.32em] text-ash"
          initial={{ opacity: 0 }}
          animate={{ opacity: exiting ? 0 : 1 }}
          transition={{ duration: 0.8, delay: exiting ? 0 : 0.4 }}
        >
          <span>Pune · India</span>
          <button type="button" onClick={skip} className="tracking-[0.32em] uppercase transition-colors hover:text-champagne">
            Skip
          </button>
        </motion.div>

        {/* Brand */}
        <motion.div
          className="flex flex-1 flex-col items-center justify-center px-6 text-center"
          animate={exiting ? { y: -60, opacity: 0 } : { y: 0, opacity: 1 }}
          transition={{ duration: 0.9, ease }}
        >
          <motion.span
            aria-hidden
            className="mb-10 block h-px w-28 origin-center bg-champagne"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.4, ease, delay: 0.15 }}
          />

          <h1 className="flex font-serif text-[clamp(2.6rem,9vw,8.5rem)] font-light leading-none tracking-[0.18em] text-alabaster" aria-hidden>
            {BRAND.split("").map((ch, i) => (
              <span key={i} className="inline-block overflow-hidden pb-[0.1em]">
                <motion.span
                  className="inline-block"
                  initial={{ y: "110%" }}
                  animate={{ y: "0%" }}
                  transition={{ duration: 1.2, ease, delay: 0.3 + i * 0.055 }}
                >
                  {ch === " " ? " " : ch}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            aria-hidden
            className="mt-5 text-[0.7rem] font-medium uppercase text-champagne"
            initial={{ opacity: 0, letterSpacing: "0.2em" }}
            animate={{ opacity: 1, letterSpacing: "0.9em" }}
            transition={{ duration: 1.6, ease, delay: 1.0 }}
          >
            Stays
          </motion.p>

          <div className="mt-14 font-serif text-[clamp(1.35rem,2.6vw,2.2rem)] font-light leading-snug" aria-hidden>
            <span className="block overflow-hidden">
              <motion.span
                className="block text-alabaster/85"
                initial={{ y: "105%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 1.1, ease, delay: 1.55 }}
              >
                Everything you need.
              </motion.span>
            </span>
            <span className="block overflow-hidden">
              <motion.span
                className="serif-italic block text-champagne-soft"
                initial={{ y: "105%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 1.1, ease, delay: 1.9 }}
              >
                Nothing you don&rsquo;t.
              </motion.span>
            </span>
          </div>
        </motion.div>

        {/* Bottom rail with progress */}
        <motion.div
          className="container-luxe pb-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: exiting ? 0 : 1 }}
          transition={{ duration: 0.8, delay: exiting ? 0 : 0.4 }}
        >
          <div className="flex items-end justify-between text-[0.62rem] uppercase tracking-[0.32em] text-ash">
            <span>Nine private residences</span>
            <motion.span className="font-serif text-3xl font-light tracking-normal text-alabaster tabular-nums">{percent}</motion.span>
          </div>
          <div className="mt-4 h-px w-full bg-alabaster/10">
            <motion.div
              className="h-px origin-left bg-champagne"
              style={{ scaleX: progress }}
            />
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
