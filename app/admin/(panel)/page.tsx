import Link from "next/link";
import { Empty, PageHeader, Stat, stayLabel, studioLabel } from "@/components/admin/ui";
import { OccupancyCalendar } from "@/components/admin/OccupancyCalendar";
import { requireAdmin } from "@/lib/admin/auth";
import { todayInIndia } from "@/lib/booking-server";
import { addDays, dayNumber, formatLong, nightsBetween } from "@/lib/dates";
import { getStore } from "@/lib/store";
import { STUDIOS } from "@/lib/studios";
import { formatINR } from "@/lib/utils";

export const instant = false;
const DAYS = 35;

export default async function AdminOverview() {
  await requireAdmin();
  const store = getStore();
  const today = todayInIndia();
  const to = addDays(today, DAYS);
  const [live, blocks, all] = await Promise.all([store.liveBetween(today, to), store.listBlocks(today), store.list({ view: "all", limit: 500 }, today)]);

  const confirmed = live.filter((b) => b.status === "confirmed");
  const arrivals = confirmed.filter((b) => b.checkIn === today || b.checkIn === addDays(today, 1));
  const departures = confirmed.filter((b) => b.checkOut === today);
  const inHouse = confirmed.filter((b) => dayNumber(b.checkIn) <= dayNumber(today) && dayNumber(b.checkOut) > dayNumber(today));

  // Nights sold in the next 30 days across all nine studios.
  const horizon = 30;
  const sold = confirmed.reduce((sum, b) => {
    const s = Math.max(dayNumber(b.checkIn), dayNumber(today));
    const e = Math.min(dayNumber(b.checkOut), dayNumber(today) + horizon);
    return sum + Math.max(0, e - s);
  }, 0);
  const occupancy = Math.round((sold / (STUDIOS.length * horizon)) * 100);

  const month = today.slice(0, 7);
  const thisMonth = all.filter((b) => b.confirmedAt?.slice(0, 7) === month);
  const revenue = thisMonth.reduce((s, b) => s + b.total - (b.refundAmount ?? (b.status === "refunded" ? b.total : 0)), 0);

  return (
    <>
      <PageHeader eyebrow={formatLong(today)} title="Good to see you." />

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="In-house tonight" value={String(inHouse.length)} hint={`of ${STUDIOS.length} studios`} />
        <Stat label="Next 30 nights" value={`${occupancy}%`} hint={`${sold} of ${STUDIOS.length * horizon} studio-nights sold`} />
        <Stat label="Bookings this month" value={String(thisMonth.length)} hint="by booking date" />
        <Stat label="Revenue this month" value={formatINR(revenue)} hint="incl. GST, after refunds" />
      </section>

      <section className="mt-12">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-serif text-3xl font-light">Next five weeks</h2>
          <div className="flex flex-wrap items-center gap-5 text-[0.62rem] uppercase tracking-[0.16em] text-ash">
            <span className="flex items-center gap-2"><span className="h-3 w-5 bg-champagne" /> Confirmed</span>
            <span className="flex items-center gap-2"><span className="h-3 w-5 border border-dashed border-champagne" /> Paying now</span>
            <span className="flex items-center gap-2"><span className="h-3 w-5 border border-alabaster/20" style={{ backgroundImage: "repeating-linear-gradient(135deg, rgba(246,244,240,.12) 0 3px, transparent 3px 6px)" }} /> Blocked</span>
          </div>
        </div>
        <OccupancyCalendar from={today} days={DAYS} bookings={live} blocks={blocks} />
      </section>

      <section className="mt-12 grid gap-8 lg:grid-cols-2">
        {[
          { title: "Arriving today & tomorrow", rows: arrivals, when: (b: (typeof arrivals)[0]) => (b.checkIn === today ? "Today" : "Tomorrow") },
          { title: "Leaving today", rows: departures, when: () => "Today" },
        ].map((col) => (
          <div key={col.title}>
            <h2 className="mb-4 font-serif text-2xl font-light">{col.title}</h2>
            {col.rows.length ? (
              <ul className="divide-y divide-alabaster/10 border-y border-alabaster/10">
                {col.rows.map((b) => (
                  <li key={b.orderId}>
                    <Link href={`/admin/bookings/${encodeURIComponent(b.orderId)}`} className="flex items-center justify-between gap-4 py-4 transition-colors hover:text-champagne">
                      <span>
                        <span className="block text-sm">{b.guestName}</span>
                        <span className="block text-xs text-ash">
                          {studioLabel(b.studioSlug)} · {stayLabel(b)} · {nightsBetween(b.checkIn, b.checkOut)} nt · {b.guests} guest{b.guests > 1 ? "s" : ""}
                        </span>
                      </span>
                      <span className="label shrink-0">{col.when(b)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty>Nothing scheduled.</Empty>
            )}
          </div>
        ))}
      </section>
    </>
  );
}
