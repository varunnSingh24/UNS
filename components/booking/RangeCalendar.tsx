"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";
import { useToday } from "@/hooks/use-today";
import { useAvailability } from "@/components/layout/AvailabilityContext";
import { BOOKING_WINDOW_DAYS, MAX_NIGHTS } from "@/lib/availability";
import { addDays, dayNumber } from "@/lib/dates";
import { cn } from "@/lib/utils";

export type Range = { checkIn: string | null; checkOut: string | null };

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const monthFmt = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric", timeZone: "UTC" });

function monthStart(iso: string) {
  return `${iso.slice(0, 7)}-01`;
}
function shiftMonth(first: string, delta: number) {
  const [y, m] = first.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return d.toISOString().slice(0, 10);
}
function daysInMonth(first: string) {
  const [y, m] = first.split("-").map(Number);
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

const legendText = "text-[0.65rem] uppercase tracking-[0.16em]";

/**
 * Stand-in drawn with the calendar's own spacing (header, month name, weekday row, day grid, key), so when
 * the real one arrives it lands on the same shapes instead of pushing the page about.
 */
export function CalendarSkeleton({ months = 2, legend = false, className }: { months?: number; legend?: boolean; className?: string }) {
  return (
    <div className={cn("select-none", className)} aria-busy="true" aria-label="Loading availability">
      <div className="mb-4 flex items-center justify-between">
        <span className="skeleton size-9" />
        <span className="skeleton h-3 w-28" />
        <span className="skeleton size-9" />
      </div>
      <div className={cn("grid gap-8", months > 1 && "md:grid-cols-2")}>
        {Array.from({ length: months }, (_, mi) => (
          <div key={mi} className={cn(mi > 0 && "hidden md:block")}>
            <p className="mb-3 flex justify-center font-serif text-xl font-light text-transparent">
              <span className="skeleton w-36">&nbsp;</span>
            </p>
            <div className="grid grid-cols-7 text-center">
              {WEEKDAYS.map((d) => (
                <span key={d} className="pb-2 text-[0.6rem] uppercase tracking-[0.18em] text-ash/40">
                  {d}
                </span>
              ))}
              {Array.from({ length: 35 }, (_, i) => (
                <DaySkeleton key={i} />
              ))}
            </div>
          </div>
        ))}
      </div>
      {legend && (
        <div className={cn("mt-5 flex gap-5 text-transparent", legendText)}>
          <span className="skeleton w-20">&nbsp;</span>
          <span className="skeleton w-20">&nbsp;</span>
        </div>
      )}
    </div>
  );
}

function DaySkeleton() {
  return (
    <span aria-hidden className="grid aspect-square place-items-center p-[22%]">
      <span className="skeleton size-full" />
    </span>
  );
}

/**
 * Two-tap range picker. With a `slug`, booked nights are struck through and
 * check-out is capped at the next booked night, so an unavailable range can
 * never be selected.
 */
export function RangeCalendar({
  value,
  onChange,
  slug,
  months = 2,
  className,
}: {
  value: Range;
  onChange: (range: Range) => void;
  slug?: string;
  months?: number;
  className?: string;
}) {
  const today = useToday();
  const { ready, isNightBooked, nextBookedNight } = useAvailability();
  const [offset, setOffset] = useState(0);
  const [hover, setHover] = useState<string | null>(null);

  const selectingCheckOut = Boolean(value.checkIn && !value.checkOut);
  const lastBookable = today ? addDays(today, BOOKING_WINDOW_DAYS) : null;

  // Furthest valid check-out for the current check-in.
  const checkoutLimit = useMemo(() => {
    if (!value.checkIn || value.checkOut) return null;
    const maxByLength = addDays(value.checkIn, MAX_NIGHTS);
    if (!slug) return maxByLength;
    const blocked = nextBookedNight(slug, addDays(value.checkIn, 1), MAX_NIGHTS);
    return blocked && dayNumber(blocked) < dayNumber(maxByLength) ? blocked : maxByLength;
  }, [value.checkIn, value.checkOut, slug, nextBookedNight]);

  if (!today) return <CalendarSkeleton months={months} legend={Boolean(slug)} className={className} />;
  // Dates are known but booked nights aren't yet: draw the real grid with placeholder days, which then fade in.
  const loading = Boolean(slug && !ready);

  const base = monthStart(today);
  const firstMonth = shiftMonth(base, offset);
  const maxOffset = 7;

  function state(iso: string) {
    const n = dayNumber(iso);
    const past = n < dayNumber(today!);
    const beyond = lastBookable ? n > dayNumber(lastBookable) : false;
    const booked = slug ? isNightBooked(slug, iso) : false;
    let disabled = past || beyond;
    if (selectingCheckOut && value.checkIn) {
      const afterIn = n > dayNumber(value.checkIn);
      // A day after check-in is a valid check-out up to the limit (you leave before the next guest arrives).
      if (afterIn) disabled = disabled || n > dayNumber(checkoutLimit!);
      else disabled = disabled || booked;
    } else {
      disabled = disabled || booked;
    }
    const inRange =
      value.checkIn &&
      (value.checkOut || hover) &&
      n > dayNumber(value.checkIn) &&
      n < dayNumber((value.checkOut ?? hover)!);
    const isStart = iso === value.checkIn;
    const isEnd = iso === value.checkOut || (!value.checkOut && iso === hover && selectingCheckOut && !disabled && n > dayNumber(value.checkIn!));
    return { disabled, booked: booked && !past, inRange, isStart, isEnd, isToday: iso === today };
  }

  function pick(iso: string) {
    if (!value.checkIn || value.checkOut || dayNumber(iso) <= dayNumber(value.checkIn)) {
      onChange({ checkIn: iso, checkOut: null });
    } else {
      onChange({ checkIn: value.checkIn, checkOut: iso });
    }
  }

  return (
    <div className={cn("select-none", className)} aria-busy={loading || undefined}>
      <div className="mb-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setOffset((o) => Math.max(0, o - 1))}
          disabled={offset === 0}
          className="grid size-9 place-items-center border border-alabaster/10 text-stone transition-colors hover:border-champagne hover:text-champagne disabled:opacity-30"
          aria-label="Previous month"
        >
          <ChevronLeft className="size-4" strokeWidth={1.25} />
        </button>
        <p className="label" aria-live="polite">
          {loading ? "Checking availability…" : selectingCheckOut ? "Select check-out" : "Select check-in"}
        </p>
        <button
          type="button"
          onClick={() => setOffset((o) => Math.min(maxOffset, o + 1))}
          disabled={offset >= maxOffset}
          className="grid size-9 place-items-center border border-alabaster/10 text-stone transition-colors hover:border-champagne hover:text-champagne disabled:opacity-30"
          aria-label="Next month"
        >
          <ChevronRight className="size-4" strokeWidth={1.25} />
        </button>
      </div>

      <div className={cn("grid gap-8", months > 1 && "md:grid-cols-2")}>
        {Array.from({ length: months }, (_, mi) => {
          const first = shiftMonth(firstMonth, mi);
          let lead = (new Date(`${first}T00:00:00Z`).getUTCDay() + 6) % 7; // Monday-first
          const count = daysInMonth(first);
          // This month: start at the current week, so past weeks don't push bookable nights out of view.
          let skip = 0;
          if (first === base) {
            const weekStart = Number(today.slice(8)) - ((new Date(`${today}T00:00:00Z`).getUTCDay() + 6) % 7);
            if (weekStart > 1) {
              skip = weekStart - 1;
              lead = 0;
            }
          }
          return (
            <div key={first} className={cn(mi > 0 && "hidden md:block")}>
              <p className="mb-3 text-center font-serif text-xl font-light">{monthFmt.format(new Date(`${first}T00:00:00Z`))}</p>
              <div className="grid grid-cols-7 text-center">
                {WEEKDAYS.map((d) => (
                  <span key={d} className="pb-2 text-[0.6rem] uppercase tracking-[0.18em] text-ash">
                    {d}
                  </span>
                ))}
                {Array.from({ length: lead }, (_, i) => (
                  <span key={`lead-${i}`} />
                ))}
                {Array.from({ length: count - skip }, (_, di) => {
                  const iso = addDays(first, di + skip);
                  if (loading) return <DaySkeleton key={iso} />;
                  const s = state(iso);
                  return (
                    <button
                      key={iso}
                      type="button"
                      disabled={s.disabled}
                      onClick={() => pick(iso)}
                      onMouseEnter={() => setHover(iso)}
                      onMouseLeave={() => setHover(null)}
                      aria-pressed={s.isStart || s.isEnd}
                      aria-label={`${iso}${s.booked ? ", booked" : ""}`}
                      className={cn(
                        "handoff relative aspect-square text-[0.8rem] transition-colors duration-200",
                        s.inRange && "bg-champagne/12 text-alabaster",
                        (s.isStart || s.isEnd) && "bg-champagne font-medium text-obsidian",
                        !s.disabled && !s.isStart && !s.isEnd && "hover:bg-alabaster/8 hover:text-champagne",
                        s.disabled && !s.isStart && "text-alabaster/20",
                        s.booked && !s.isStart && !s.isEnd && "line-through decoration-danger/60"
                      )}
                    >
                      {Number(iso.slice(8))}
                      {s.isToday && !s.isStart && <span className="absolute bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full bg-champagne" />}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {slug && (
        <div className={cn("mt-5 flex flex-wrap items-center gap-5 text-ash", legendText)}>
          <span className="flex items-center gap-2">
            <span className="size-2.5 bg-champagne" /> Your stay
          </span>
          <span className="flex items-center gap-2">
            <span className="text-alabaster/30 line-through decoration-danger/60">14</span> Reserved
          </span>
          <span className="flex items-center gap-2">
            <span className="size-1 rounded-full bg-champagne" /> Today
          </span>
        </div>
      )}
    </div>
  );
}
