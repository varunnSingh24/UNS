import Link from "next/link";
import { addDays, dayNumber, weekday } from "@/lib/dates";
import type { Block, Booking } from "@/lib/store/types";
import { LOCATIONS, STUDIOS } from "@/lib/studios";
import { cn } from "@/lib/utils";

const DOW = ["S", "M", "T", "W", "T", "F", "S"];

/** One row per studio, one column per night: bookings, live holds and owner blocks as bars. */
export function OccupancyCalendar({ from, days, bookings, blocks }: { from: string; days: number; bookings: Booking[]; blocks: Block[] }) {
  const start = dayNumber(from);
  const dates = Array.from({ length: days }, (_, i) => addDays(from, i));
  const span = (a: string, b: string) => {
    const s = Math.max(0, dayNumber(a) - start);
    const e = Math.min(days, dayNumber(b) - start);
    return e > s ? { left: `${(s / days) * 100}%`, width: `${((e - s) / days) * 100}%`, clippedStart: dayNumber(a) < start } : null;
  };

  return (
    <div className="overflow-x-auto border border-alabaster/10 bg-obsidian-2" data-lenis-prevent>
      <div className="min-w-[1100px]">
        {/* Day header */}
        <div className="grid grid-cols-[200px_1fr] border-b border-alabaster/10">
          <div className="px-4 py-3 text-[0.6rem] uppercase tracking-[0.2em] text-ash">Studio</div>
          <div className="grid" style={{ gridTemplateColumns: `repeat(${days}, minmax(0, 1fr))` }}>
            {dates.map((d, i) => {
              const wk = weekday(d);
              return (
                <div key={d} className={cn("border-l border-alabaster/5 py-2 text-center", (wk === 5 || wk === 6) && "bg-alabaster/[0.025]")}>
                  <p className="text-[0.55rem] text-ash">{DOW[wk]}</p>
                  <p className={cn("text-[0.7rem]", i === 0 ? "font-medium text-champagne" : "text-stone")}>{Number(d.slice(8))}</p>
                  {(d.endsWith("-01") || i === 0) && (
                    <p className="text-[0.5rem] uppercase tracking-wider text-champagne">
                      {new Intl.DateTimeFormat("en-IN", { month: "short", timeZone: "UTC" }).format(new Date(`${d}T00:00:00Z`))}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {STUDIOS.map((s) => (
          <div key={s.slug} className="grid grid-cols-[200px_1fr] border-b border-alabaster/5 last:border-b-0">
            <div className="px-4 py-3">
              <p className="truncate text-sm">{s.name}</p>
              <p className="text-[0.6rem] uppercase tracking-[0.16em] text-ash">{LOCATIONS[s.location].short}</p>
            </div>
            <div className="relative">
              <div className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${days}, minmax(0, 1fr))` }}>
                {dates.map((d) => (
                  <div key={d} className={cn("border-l border-alabaster/5", (weekday(d) === 5 || weekday(d) === 6) && "bg-alabaster/[0.025]")} />
                ))}
              </div>
              {blocks
                .filter((b) => b.studioSlug === s.slug)
                .map((b) => {
                  const p = span(b.checkIn, b.checkOut);
                  return (
                    p && (
                      <div
                        key={b.id}
                        title={`Blocked: ${b.reason}`}
                        className="absolute inset-y-2.5 overflow-hidden border border-alabaster/20 px-2 text-[0.62rem] leading-[1.9rem] text-stone"
                        style={{ left: p.left, width: p.width, backgroundImage: "repeating-linear-gradient(135deg, rgba(246,244,240,.06) 0 4px, transparent 4px 8px)" }}
                      >
                        <span className="truncate">{b.reason}</span>
                      </div>
                    )
                  );
                })}
              {bookings
                .filter((b) => b.studioSlug === s.slug)
                .map((b) => {
                  const p = span(b.checkIn, b.checkOut);
                  if (!p) return null;
                  const pending = b.status === "pending";
                  return (
                    <Link
                      key={b.orderId}
                      href={`/admin/bookings/${encodeURIComponent(b.orderId)}`}
                      title={`${b.guestName} · ${b.reference ?? "paying now"} · ${b.guests} guest${b.guests > 1 ? "s" : ""}`}
                      className={cn(
                        "absolute inset-y-2.5 overflow-hidden px-2 text-[0.66rem] font-medium leading-[1.9rem] transition-opacity hover:opacity-85",
                        pending ? "border border-dashed border-champagne text-champagne" : "bg-champagne text-obsidian",
                        !p.clippedStart && "ml-px"
                      )}
                      style={{ left: p.left, width: p.width }}
                    >
                      <span className="block truncate">{pending ? "Paying…" : b.guestName.split(" ")[0]}</span>
                    </Link>
                  );
                })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
