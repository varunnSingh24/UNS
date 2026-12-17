"use client";

import { Search, X } from "lucide-react";
import { motion } from "motion/react";
import Form from "next/form";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { pillSpring } from "@/components/ui/pill-group";
import { cn } from "@/lib/utils";

/**
 * The booking list's views. The underline glides to the tapped view straight away; the list follows when the
 * server has it ready.
 */
export function ViewTabs({ views, current, q }: { views: { id: string; label: string }[]; current: string; q: string }) {
  const [tapped, setTapped] = useState<{ id: string; from: string } | null>(null);
  if (tapped && tapped.from !== current) setTapped(null);
  const shown = tapped?.id ?? current;

  return (
    <nav aria-label="Booking views" className="no-scrollbar mb-6 flex gap-1 overflow-x-auto border-b border-alabaster/10">
      {views.map((v) => {
        const on = v.id === shown;
        return (
          <Link
            key={v.id}
            href={`/admin/bookings?view=${v.id}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
            aria-current={v.id === current ? "page" : undefined}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0 || v.id === current) return;
              setTapped({ id: v.id, from: current });
            }}
            className={cn(
              "relative shrink-0 px-4 py-3 text-[0.68rem] uppercase tracking-[0.2em] transition-colors duration-300",
              on ? "text-alabaster" : "text-ash hover:text-alabaster"
            )}
          >
            {v.label}
            {on && <motion.span layoutId="booking-view" aria-hidden className="absolute inset-x-0 -bottom-px h-px bg-champagne" transition={pillSpring} />}
          </Link>
        );
      })}
    </nav>
  );
}

/**
 * Search that stays out of the way: a magnifier until it's needed, then it opens into a field (also with the
 * "/" key). It stays open while it holds a search, and Escape clears and closes it.
 */
export function BookingSearch({ view, initial }: { view: string; initial: string }) {
  const [open, setOpen] = useState(Boolean(initial));
  const [value, setValue] = useState(initial);
  const input = useRef<HTMLInputElement>(null);
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      e.preventDefault();
      setOpen(true);
      input.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Empties the field; if the list is showing a search, shows the full list again.
  function clear() {
    flushSync(() => setValue(""));
    if (initial) form.current?.requestSubmit();
  }

  function expand() {
    setOpen(true);
    input.current?.focus();
  }

  return (
    <Form
      ref={form}
      role="search"
      action="/admin/bookings"
      className={cn(
        "relative h-11 overflow-hidden border transition-[width,border-color] duration-500 ease-luxe",
        open ? "w-full border-champagne/60 sm:w-80" : "w-11 border-alabaster/15 hover:border-alabaster/40"
      )}
      onBlur={(e) => {
        if (!value && !e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <input type="hidden" name="view" value={view} />
      <button
        type={open ? "submit" : "button"}
        onClick={open ? undefined : expand}
        aria-label={open ? "Search" : "Search bookings"}
        aria-expanded={open}
        className="absolute inset-y-0 left-0 z-10 grid w-11 place-items-center text-ash transition-colors hover:text-champagne"
      >
        <Search className="size-4" strokeWidth={1.5} />
      </button>
      <input
        ref={input}
        name="q"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== "Escape") return;
          e.preventDefault();
          if (value) {
            clear();
          } else {
            setOpen(false);
            input.current?.blur();
          }
        }}
        tabIndex={open ? 0 : -1}
        aria-hidden={!open}
        placeholder="Reference, name, email or phone"
        aria-label="Search bookings"
        className={cn(
          "h-full w-full min-w-0 bg-transparent pl-11 pr-10 text-sm outline-none transition-opacity duration-300 placeholder:text-ash",
          open ? "opacity-100" : "pointer-events-none opacity-0"
        )}
      />
      {open && value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            clear();
            input.current?.focus();
          }}
          className="absolute inset-y-0 right-0 grid w-10 place-items-center text-ash transition-colors hover:text-champagne"
        >
          <X className="size-3.5" strokeWidth={1.5} />
        </button>
      )}
    </Form>
  );
}
