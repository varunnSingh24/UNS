"use client";

import { LayoutGroup, motion } from "motion/react";
import { useId, useRef } from "react";
import { cn } from "@/lib/utils";

export const pillSpring = { type: "spring", stiffness: 420, damping: 36 } as const;

/**
 * Pick one of a few options. The gold pill glides from the old choice to the new one. Behaves as a radio
 * group (arrow keys move the choice) and, given a `name`, submits the choice with its form.
 */
export function PillGroup<T extends string>({
  options,
  value,
  onChange,
  name,
  label,
  className,
  itemClassName,
}: {
  options: readonly { value: T; label: React.ReactNode }[];
  value: T | "";
  onChange: (value: T) => void;
  name?: string;
  /** Accessible name for the group, when there's no visible legend pointing at it. */
  label?: string;
  className?: string;
  itemClassName?: string;
}) {
  const group = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = options.findIndex((o) => o.value === value);

  function move(from: number, delta: number) {
    const next = (from + delta + options.length) % options.length;
    onChange(options[next].value);
    refs.current[next]?.focus();
  }

  return (
    <div role="radiogroup" aria-label={label} className={cn("flex flex-wrap gap-1.5", className)}>
      <LayoutGroup id={group}>
        {options.map((o, i) => {
          const on = i === current;
          return (
            <button
              key={o.value}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={on}
              tabIndex={on || (current === -1 && i === 0) ? 0 : -1}
              onClick={() => onChange(o.value)}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight" || e.key === "ArrowDown") {
                  e.preventDefault();
                  move(i, 1);
                } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
                  e.preventDefault();
                  move(i, -1);
                }
              }}
              className={cn(
                "relative border px-4 py-2.5 text-[0.66rem] font-medium uppercase tracking-[0.18em] transition-colors duration-300",
                on ? "border-champagne text-obsidian" : "border-alabaster/15 text-stone hover:border-alabaster/35 hover:text-alabaster",
                itemClassName
              )}
            >
              {on && <motion.span layoutId="pill" aria-hidden className="absolute -inset-px bg-champagne" transition={pillSpring} />}
              <span className="relative">{o.label}</span>
            </button>
          );
        })}
      </LayoutGroup>
      {name && <input type="hidden" name={name} value={value} />}
    </div>
  );
}
