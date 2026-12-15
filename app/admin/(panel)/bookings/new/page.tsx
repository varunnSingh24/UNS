import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { ManualBookingForm } from "@/components/admin/ManualBookingForm";
import { PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { todayInIndia } from "@/lib/booking-server";
import { loadPricing } from "@/lib/prices";

export const instant = false;

export default async function NewBooking() {
  await requireAdmin();
  const pricing = await loadPricing();
  return (
    <>
      <Link href="/admin/bookings" className="mb-8 inline-flex items-center gap-2 text-[0.68rem] uppercase tracking-[0.22em] text-ash hover:text-champagne">
        <ArrowLeft className="size-3.5" /> All bookings
      </Link>
      <PageHeader eyebrow="Reservations" title="Add a booking" />
      <p className="-mt-4 mb-10 max-w-2xl text-sm leading-relaxed text-stone">
        For guests who book by phone, WhatsApp or in person. The nights close on the website straight away, and the booking
        appears in your bookings, calendar and revenue like any other.
      </p>
      <ManualBookingForm pricing={pricing} today={todayInIndia()} />
    </>
  );
}
