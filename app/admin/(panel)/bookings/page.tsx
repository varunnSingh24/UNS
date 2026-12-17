import { Plus } from "lucide-react";
import Link from "next/link";
import { BookingSearch, ViewTabs } from "@/components/admin/BookingFilters";
import { Empty, PageHeader, StatusBadge, stayLabel, studioLabel, studioSub } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { todayInIndia } from "@/lib/booking-server";
import { nightsBetween } from "@/lib/dates";
import { getStore, type BookingFilter } from "@/lib/store";
import { formatINR } from "@/lib/utils";

export const instant = false;

const VIEWS: { id: BookingFilter["view"]; label: string }[] = [
  { id: "upcoming", label: "Upcoming" },
  { id: "pending", label: "Paying now" },
  { id: "past", label: "Past" },
  { id: "cancelled", label: "Cancelled" },
  { id: "all", label: "All" },
];

export default async function AdminBookings({ searchParams }: PageProps<"/admin/bookings">) {
  await requireAdmin();
  const sp = await searchParams;
  const view = (VIEWS.find((v) => v.id === sp.view)?.id ?? "upcoming") as BookingFilter["view"];
  const q = typeof sp.q === "string" ? sp.q.slice(0, 80) : "";
  const rows = await getStore().list({ view, q }, todayInIndia());

  return (
    <>
      <PageHeader eyebrow="Reservations" title="Bookings">
        <div className="flex w-full flex-wrap-reverse items-center justify-end gap-3 sm:w-auto sm:flex-nowrap">
          <BookingSearch view={view} initial={q} />
          <Link href="/admin/bookings/new" className="inline-flex h-11 shrink-0 items-center gap-2 bg-champagne px-5 text-[0.68rem] font-medium uppercase tracking-[0.2em] text-obsidian transition-colors hover:bg-champagne-soft">
            <Plus className="size-4" strokeWidth={1.5} /> Add a booking
          </Link>
        </div>
      </PageHeader>

      <ViewTabs views={VIEWS} current={view} q={q} />

      {rows.length === 0 ? (
        <Empty>{q ? `No bookings match “${q}”.` : "No bookings here yet."}</Empty>
      ) : (
        <div className="overflow-x-auto" data-lenis-prevent>
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead>
              <tr className="border-b border-alabaster/10 text-[0.6rem] uppercase tracking-[0.18em] text-ash">
                <th className="py-3 pr-4 font-medium">Guest</th>
                <th className="py-3 pr-4 font-medium">Residence</th>
                <th className="py-3 pr-4 font-medium">Stay</th>
                <th className="py-3 pr-4 font-medium">Reference</th>
                <th className="py-3 pr-4 text-right font-medium">Total</th>
                <th className="py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((b) => (
                <tr key={b.orderId} className="group border-b border-alabaster/5 transition-colors hover:bg-alabaster/[0.03]">
                  <td className="py-4 pr-4">
                    <Link href={`/admin/bookings/${encodeURIComponent(b.orderId)}`} className="block group-hover:text-champagne">
                      {b.guestName}
                      <span className="block text-xs text-ash">{b.paymentProvider === "manual" ? `Added in admin · ${b.paymentMethod ?? ""}` : b.guestEmail}</span>
                    </Link>
                  </td>
                  <td className="py-4 pr-4">
                    {studioLabel(b.studioSlug)}
                    <span className="block text-xs text-ash">{studioSub(b.studioSlug)}</span>
                  </td>
                  <td className="py-4 pr-4">
                    {stayLabel(b)}
                    <span className="block text-xs text-ash">
                      {nightsBetween(b.checkIn, b.checkOut)} nights · {b.guests} guest{b.guests > 1 ? "s" : ""}
                    </span>
                  </td>
                  <td className="py-4 pr-4 font-mono text-xs tracking-wider text-champagne">{b.reference ?? "—"}</td>
                  <td className="py-4 pr-4 text-right">
                    {formatINR(b.total)}
                    {b.refundAmount ? <span className="block text-xs text-ash">−{formatINR(b.refundAmount)} refunded</span> : null}
                  </td>
                  <td className="py-4">
                    <StatusBadge status={b.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
