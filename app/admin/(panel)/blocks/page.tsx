import { Trash2 } from "lucide-react";
import Link from "next/link";
import { BlockForm } from "@/components/admin/BlockForm";
import { Empty, PageHeader, stayLabel, studioLabel, studioSub } from "@/components/admin/ui";
import { deleteBlock } from "@/lib/admin/actions";
import { requireAdmin } from "@/lib/admin/auth";
import { todayInIndia } from "@/lib/booking-server";
import { nightsBetween } from "@/lib/dates";
import { getStore } from "@/lib/store";

export const instant = false;

export default async function AdminBlocks() {
  await requireAdmin();
  const today = todayInIndia();
  const blocks = await getStore().listBlocks(today);

  return (
    <>
      <PageHeader eyebrow="Inventory" title="Blocked dates" />
      <p className="-mt-4 mb-8 max-w-2xl text-sm leading-relaxed text-stone">
        Close nights kept for maintenance, family or personal use. Blocked nights disappear from the website calendar
        straight away. You can&rsquo;t block nights a guest has already booked. For a guest who booked by phone or WhatsApp,
        use <Link href="/admin/bookings/new" className="text-champagne underline-offset-4 hover:underline">Add a booking</Link> instead, so
        their details, payment and confirmation are kept.
      </p>

      <BlockForm today={today} />

      <h2 className="mb-4 mt-12 font-serif text-2xl font-light">Upcoming blocks</h2>
      {blocks.length === 0 ? (
        <Empty>No dates are blocked.</Empty>
      ) : (
        <ul className="divide-y divide-alabaster/10 border-y border-alabaster/10">
          {blocks.map((k) => (
            <li key={k.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
              <div>
                <p className="text-sm">
                  {studioLabel(k.studioSlug)} <span className="text-ash">· {studioSub(k.studioSlug)}</span>
                </p>
                <p className="text-xs text-ash">
                  {stayLabel(k)} · {nightsBetween(k.checkIn, k.checkOut)} nights · {k.reason}
                </p>
              </div>
              <form action={deleteBlock}>
                <input type="hidden" name="id" value={k.id} />
                <button type="submit" className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-ash transition-colors hover:text-danger">
                  <Trash2 className="size-3.5" strokeWidth={1.5} /> Reopen
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
