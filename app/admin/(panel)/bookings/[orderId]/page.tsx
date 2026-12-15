import { ArrowLeft, ArrowUpRight, Mail } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CancelForm, ResendForm } from "@/components/admin/BookingActions";
import { StatusBadge, studioLabel, studioSub } from "@/components/admin/ui";
import { WhatsAppIcon } from "@/components/layout/WhatsAppIcon";
import { requireAdmin } from "@/lib/admin/auth";
import { formatLong, nightsBetween } from "@/lib/dates";
import { PAY_AT_CHECK_IN } from "@/lib/notify/payment";
import { policyRefund } from "@/lib/policy";
import { loadPricing } from "@/lib/prices";
import { getStore } from "@/lib/store";
import { formatINR } from "@/lib/utils";

export const instant = false;

const when = (iso: string | null) =>
  iso ? new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(new Date(iso)) : "—";

export default async function AdminBooking({ params, searchParams }: PageProps<"/admin/bookings/[orderId]">) {
  await requireAdmin();
  const { orderId } = await params;
  const justAdded = (await searchParams).added === "1";
  const b = await getStore().get(decodeURIComponent(orderId));
  if (!b) notFound();

  const nights = nightsBetween(b.checkIn, b.checkOut);
  const refund = policyRefund(b, await loadPricing());
  const firstName = b.guestName.split(" ")[0];

  const details: [string, React.ReactNode][] = [
    ["Residence", <>{studioLabel(b.studioSlug)} <span className="text-ash">· {studioSub(b.studioSlug)}</span></>],
    ["Check-in", `${formatLong(b.checkIn)} · from 2:00 PM`],
    ["Check-out", `${formatLong(b.checkOut)} · by 11:00 AM`],
    ["Nights · guests", `${nights} nights · ${b.guests} guest${b.guests > 1 ? "s" : ""}`],
    ["Email", b.guestEmail ? <a key="e" href={`mailto:${b.guestEmail}`} className="hover:text-champagne">{b.guestEmail}</a> : "—"],
    ["WhatsApp", <a key="w" href={`https://wa.me/${b.guestPhone}`} target="_blank" rel="noopener noreferrer" className="hover:text-champagne">+{b.guestPhone}</a>],
    ["Special requests", b.specialRequests || "—"],
  ];

  const money: [string, string][] = [
    ["Room", formatINR(b.subtotal)],
    ["GST", formatINR(b.gst)],
    [b.paymentMethod === PAY_AT_CHECK_IN ? "To pay at check-in" : "Total paid", formatINR(b.total)],
    ...(b.refundAmount ? ([["Refunded", `−${formatINR(b.refundAmount)}`]] as [string, string][]) : []),
  ];

  const timeline: [string, string][] = [
    ...(b.paymentProvider === "manual"
      ? ([["Added in admin", when(b.createdAt)]] as [string, string][])
      : ([["Checkout started", when(b.createdAt)], ["Payment confirmed", when(b.confirmedAt)]] as [string, string][])),
    ...(b.cancelledAt ? ([["Cancelled", when(b.cancelledAt)]] as [string, string][]) : []),
  ];

  return (
    <>
      <Link href="/admin/bookings" className="mb-8 inline-flex items-center gap-2 text-[0.68rem] uppercase tracking-[0.22em] text-ash hover:text-champagne">
        <ArrowLeft className="size-3.5" /> All bookings
      </Link>

      {justAdded && (
        <p role="status" className="mb-8 border border-success/40 px-5 py-4 text-sm text-success">
          Booking added. Those nights are now closed on the website.
          {b.emailStatus !== "skipped" || b.whatsappStatus !== "skipped" ? ` Confirmation: email ${b.emailStatus ?? "—"}, WhatsApp ${b.whatsappStatus ?? "—"}.` : ""}
        </p>
      )}

      <header className="mb-10 flex flex-wrap items-start justify-between gap-6">
        <div>
          <div className="mb-3 flex items-center gap-3">
            <StatusBadge status={b.status} />
            <span className="font-mono text-sm tracking-[0.14em] text-champagne">{b.reference ?? "No reference yet"}</span>
          </div>
          <h1 className="font-serif text-4xl font-light md:text-5xl">{b.guestName}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={`https://wa.me/${b.guestPhone}?text=${encodeURIComponent(`Hello ${firstName}, this is the Urban Nova concierge about booking ${b.reference ?? ""}.`)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 border border-alabaster/20 px-4 py-2.5 text-[0.68rem] uppercase tracking-[0.18em] hover:border-champagne hover:text-champagne">
            <WhatsAppIcon className="size-3.5" /> Message guest
          </a>
          {b.guestEmail && (
            <a href={`mailto:${b.guestEmail}?subject=${encodeURIComponent(`Your stay · ${b.reference ?? ""}`)}`} className="inline-flex items-center gap-2 border border-alabaster/20 px-4 py-2.5 text-[0.68rem] uppercase tracking-[0.18em] hover:border-champagne hover:text-champagne">
              <Mail className="size-3.5" strokeWidth={1.5} /> Email
            </a>
          )}
        </div>
      </header>

      <div className="grid gap-10 xl:grid-cols-[1fr_380px]">
        <div className="space-y-10">
          <section>
            <h2 className="label mb-4">Stay</h2>
            <dl className="divide-y divide-alabaster/10 border-y border-alabaster/10">
              {details.map(([k, v]) => (
                <div key={k} className="grid gap-1 py-3.5 sm:grid-cols-[180px_1fr]">
                  <dt className="text-xs text-ash">{k}</dt>
                  <dd className="break-words text-sm">{v}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section>
            <h2 className="label mb-4">Timeline</h2>
            <ol className="space-y-3 border-l border-alabaster/15 pl-5">
              {timeline.map(([k, v]) => (
                <li key={k} className="relative text-sm">
                  <span className="absolute -left-[1.4rem] top-1.5 size-2 rounded-full bg-champagne" />
                  {k} <span className="text-ash">· {v}</span>
                </li>
              ))}
              {b.cancelReason && <li className="text-sm text-stone">Reason: {b.cancelReason}</li>}
            </ol>
          </section>

          {b.status === "confirmed" && (
            <section>
              <h2 className="label mb-4">Confirmations</h2>
              <p className="mb-4 text-sm text-stone">
                Email: <span className="text-alabaster">{b.emailStatus ?? "—"}</span> · WhatsApp: <span className="text-alabaster">{b.whatsappStatus ?? "—"}</span>
              </p>
              <ResendForm orderId={b.orderId} />
            </section>
          )}
        </div>

        <aside className="space-y-8">
          <section className="border border-alabaster/10 bg-obsidian-2 p-6">
            <h2 className="label mb-4">Payment</h2>
            <dl className="space-y-2.5 text-sm">
              {money.map(([k, v]) => (
                <div key={k} className="flex justify-between">
                  <dt className="text-stone">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 break-all font-mono text-[0.7rem] text-ash">
              {b.paymentProvider === "manual"
                ? `Added in admin · ${b.paymentMethod ?? "payment not recorded"}${b.paymentId ? ` · ref ${b.paymentId}` : ""}`
                : `${b.paymentProvider === "mock" ? "Test payment" : "Razorpay"} · ${b.paymentId ?? "unpaid"}`}
              {b.refundId && <><br />Refund · {b.refundId}</>}
            </p>
            {b.paymentProvider === "razorpay" && b.paymentId && (
              <a href={`https://dashboard.razorpay.com/app/payments/${b.paymentId}`} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-xs text-champagne hover:underline">
                Open in Razorpay <ArrowUpRight className="size-3.5" />
              </a>
            )}
          </section>

          {b.status === "confirmed" && (
            <section className="border border-alabaster/10 p-6">
              <h2 className="label mb-5">Cancel &amp; refund</h2>
              <CancelForm orderId={b.orderId} total={b.total} suggested={refund.amount} rule={refund.rule} provider={b.paymentProvider} />
            </section>
          )}
        </aside>
      </div>
    </>
  );
}
