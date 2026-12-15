"use client";

import { CalendarDays, ChevronDown, Minus, Plus, Search } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { RangeCalendar } from "@/components/booking/RangeCalendar";
import { useLenis } from "@/components/layout/SmoothScroll";
import { useAvailability } from "@/components/layout/AvailabilityContext";
import { useIntro } from "@/components/layout/IntroContext";
import { useSearch, type LocationFilter } from "@/components/layout/SearchContext";
import { Magnetic } from "@/components/motion/Magnetic";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { formatShort, nightsBetween } from "@/lib/dates";
import { STUDIOS } from "@/lib/studios";

export function BookingBar() {
  const { search, setSearch, markSearched } = useSearch();
  const lenis = useLenis();
  const { introDone } = useIntro();
  const { isRangeAvailable } = useAvailability();
  const [open, setOpen] = useState(false);
  // Set when Search opened the calendar: once both dates are picked, the search runs by itself.
  const [searchAfterDates, setSearchAfterDates] = useState(false);

  const nights = search.checkIn && search.checkOut ? nightsBetween(search.checkIn, search.checkOut) : 0;

  function openCalendar(thenSearch: boolean) {
    setSearchAfterDates(thenSearch);
    setOpen(true);
  }

  function closeCalendar(range: { checkIn: string | null; checkOut: string | null }) {
    setOpen(false);
    if (searchAfterDates && range.checkIn && range.checkOut) submit(range.checkIn, range.checkOut);
    setSearchAfterDates(false);
  }

  function submit(checkIn = search.checkIn, checkOut = search.checkOut) {
    if (!checkIn || !checkOut) {
      openCalendar(true);
      return;
    }
    markSearched();
    const pool = STUDIOS.filter((s) => search.location === "all" || s.location === search.location);
    const free = pool.filter((s) => s.maxGuests >= search.guests && isRangeAvailable(s.slug, checkIn, checkOut));
    if (free.length) {
      toast.success(`${free.length} residence${free.length > 1 ? "s" : ""} available`, {
        description: `${formatShort(checkIn)} – ${formatShort(checkOut)} · ${search.guests} guest${search.guests > 1 ? "s" : ""}`,
      });
    } else {
      toast("Fully reserved for those dates", { description: "Try shifting by a night, or ask the concierge to waitlist you." });
    }
    const target = document.getElementById("collection");
    if (lenis && target) lenis.scrollTo(target, { offset: -40 });
    else target?.scrollIntoView({ behavior: "smooth" });
  }

  const field = "group flex min-w-0 flex-col justify-center gap-1.5 px-5 py-3.5 text-left transition-colors hover:bg-alabaster/[0.04] lg:px-7";

  return (
    <div
      data-ready={introDone ? "true" : "false"}
      className="bar-enter glass grid grid-cols-2 divide-alabaster/10 lg:grid-cols-[1.1fr_1.6fr_0.9fr_auto] lg:divide-x"
      role="search"
      aria-label="Check availability"
    >
      <label className={`${field} col-span-2 border-b border-alabaster/10 lg:col-span-1 lg:border-b-0`}>
        <span className="label">Location</span>
        <span className="relative flex items-center">
          <select
            value={search.location}
            onChange={(e) => setSearch({ location: e.target.value as LocationFilter })}
            className="w-full cursor-pointer appearance-none bg-transparent pr-6 font-serif text-xl font-light text-alabaster outline-none"
          >
            <option value="all" className="bg-obsidian">All residences</option>
            <option value="lodha-belmondo" className="bg-obsidian">Lodha Belmondo</option>
            <option value="vishal-nagar" className="bg-obsidian">Vishal Nagar</option>
          </select>
          <ChevronDown className="pointer-events-none absolute right-0 size-4 text-ash" strokeWidth={1.25} />
        </span>
      </label>

      <button type="button" onClick={() => openCalendar(false)} className={`${field} col-span-2 border-b border-alabaster/10 lg:col-span-1 lg:border-b-0`}>
        <span className="label flex items-center gap-2">
          <CalendarDays className="size-3.5" strokeWidth={1.25} /> Check-in — Check-out
        </span>
        <span className="truncate font-serif text-xl font-light">
          {search.checkIn ? formatShort(search.checkIn) : "Add dates"}
          <span className="px-2 text-ash">—</span>
          {search.checkOut ? formatShort(search.checkOut) : "Add dates"}
          {nights > 0 && <span className="ml-3 align-middle text-xs tracking-[0.18em] text-champagne uppercase">{nights} nt</span>}
        </span>
      </button>

      <div className={field}>
        <span className="label">Guests</span>
        <span className="flex items-center gap-4">
          <button
            type="button"
            aria-label="Fewer guests"
            onClick={() => setSearch({ guests: Math.max(1, search.guests - 1) })}
            className="grid size-7 place-items-center border border-alabaster/15 text-stone transition-colors hover:border-champagne hover:text-champagne"
          >
            <Minus className="size-3" />
          </button>
          <span className="w-4 text-center font-serif text-xl font-light" aria-live="polite">
            {search.guests}
          </span>
          <button
            type="button"
            aria-label="More guests"
            onClick={() => setSearch({ guests: Math.min(3, search.guests + 1) })}
            className="grid size-7 place-items-center border border-alabaster/15 text-stone transition-colors hover:border-champagne hover:text-champagne"
          >
            <Plus className="size-3" />
          </button>
        </span>
      </div>

      <div className="flex items-center p-2.5">
        <Magnetic className="w-full" strength={0.18}>
          <Button size="lg" onClick={() => submit()} className="h-full min-h-14 w-full">
            <Search strokeWidth={1.5} /> <span className="hidden sm:inline">Check Availability</span>
            <span className="sm:hidden">Search</span>
          </Button>
        </Magnetic>
      </div>

      <Dialog open={open} onOpenChange={(o) => (o ? setOpen(true) : closeCalendar(search))}>
        <DialogContent className="max-w-3xl">
          <DialogTitle className="font-serif text-3xl font-light">When are you arriving?</DialogTitle>
          <DialogDescription className="mt-1 mb-6 text-sm text-stone">Choose check-in, then check-out. Up to 30 nights.</DialogDescription>
          <RangeCalendar
            value={{ checkIn: search.checkIn, checkOut: search.checkOut }}
            onChange={(r) => {
              setSearch(r);
              if (r.checkIn && r.checkOut) setTimeout(() => closeCalendar(r), 280);
            }}
          />
          <div className="mt-6 flex justify-between border-t border-alabaster/10 pt-5">
            <Button variant="ghost" size="sm" className="px-0" onClick={() => setSearch({ checkIn: null, checkOut: null })}>
              Clear dates
            </Button>
            <Button size="sm" disabled={!search.checkIn || !search.checkOut} onClick={() => closeCalendar(search)}>
              Done
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
