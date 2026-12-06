"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { Studio } from "@/lib/studios";
import { cn } from "@/lib/utils";

/** Schematic plan: hover or tap a zone to read what's in it. */
export function FloorPlan({ studio }: { studio: Studio }) {
  const [active, setActive] = useState(studio.zones[0].id);
  const zone = studio.zones.find((z) => z.id === active)!;

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
      <div className="lg:col-span-7">
        <div className="relative border border-alabaster/10 bg-obsidian-2 p-4 md:p-8">
          <svg viewBox="0 0 100 64" className="h-auto w-full" role="group" aria-label={`Floor plan of ${studio.name}`}>
            <defs>
              <pattern id="hatch" width="1.6" height="1.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <line x1="0" y1="0" x2="0" y2="1.6" stroke="#C8A97E" strokeOpacity="0.35" strokeWidth="0.25" />
              </pattern>
            </defs>
            <rect x="2" y="2" width="96" height="60" fill="none" stroke="#F6F4F0" strokeOpacity="0.5" strokeWidth="0.6" />
            {studio.zones.map((z) => {
              const on = z.id === active;
              return (
                <g
                  key={z.id}
                  role="button"
                  tabIndex={0}
                  aria-pressed={on}
                  aria-label={z.label}
                  onMouseEnter={() => setActive(z.id)}
                  onFocus={() => setActive(z.id)}
                  onClick={() => setActive(z.id)}
                  className="cursor-pointer outline-none"
                >
                  <rect
                    x={z.x}
                    y={z.y}
                    width={z.w}
                    height={z.h}
                    fill={on ? "url(#hatch)" : "transparent"}
                    stroke={on ? "#C8A97E" : "#F6F4F0"}
                    strokeOpacity={on ? 1 : 0.22}
                    strokeWidth={on ? 0.5 : 0.3}
                    className="transition-all duration-500"
                  />
                  <text
                    x={z.x + z.w / 2}
                    y={z.y + z.h / 2}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize="2.3"
                    letterSpacing="0.35"
                    fill={on ? "#C8A97E" : "#F6F4F0"}
                    fillOpacity={on ? 1 : 0.55}
                    className="pointer-events-none uppercase transition-all duration-500"
                  >
                    {z.label}
                  </text>
                </g>
              );
            })}
            <text x="98" y="63.6" textAnchor="end" fontSize="1.8" fill="#8a857d" letterSpacing="0.3">
              {studio.sqft} SQ FT · NOT TO SCALE
            </text>
          </svg>
        </div>
      </div>

      <div className="lg:col-span-4 lg:col-start-9">
        <ul className="mb-8 flex flex-wrap gap-2">
          {studio.zones.map((z) => (
            <li key={z.id}>
              <button
                type="button"
                onClick={() => setActive(z.id)}
                className={cn(
                  "border px-3.5 py-2.5 text-[0.62rem] uppercase tracking-[0.2em] transition-colors",
                  z.id === active ? "border-champagne bg-champagne text-obsidian" : "border-alabaster/15 text-stone hover:border-champagne hover:text-champagne"
                )}
              >
                {z.label}
              </button>
            </li>
          ))}
        </ul>
        <div className="min-h-[9rem]" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.div
              key={zone.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <h3 className="font-serif text-4xl font-light">{zone.label}</h3>
              <p className="mt-4 text-base leading-relaxed text-stone">{zone.detail}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
