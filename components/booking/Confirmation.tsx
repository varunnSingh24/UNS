"use client";

import { CalendarPlus, Check, Copy, Mail, MapPin, TriangleAlert } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { WhatsAppIcon } from "@/components/layout/WhatsAppIcon";
import { Ambient } from "@/components/ui/ambient";
import { BlurImage } from "@/components/ui/blur-image";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { ConfirmResponse, NotificationStatus } from "@/lib/booking-schema";
import { formatLong } from "@/lib/dates";
import { whatsappLink } from "@/lib/site";
import { LOCATIONS, type Studio } from "@/lib/studios";
import { cn, formatINR } from "@/lib/utils";
import { buildICS } from "./payment";

const ease = [0.22, 1, 0.36, 1] as const;

function Status({ status, label, detail }: { status: NotificationStatus; label: string; detail: string }) {
  const tone = {
    sent: { text: "Delivered", cls: "text-success", Icon: Check },
    mocked: { text: "Test mode · previewed", cls: "text-champagne", Icon: Check },
    failed: { text: "Not sent · concierge alerted", cls: "text-danger", Icon: TriangleAlert },
  }[status];
  return (
    <div className="flex items-center justify-between gap-4 border-b border-alabaster/10 py-4">
      <div>
        <p className="text-sm">{label}</p>
        <p className="mt-0.5 text-xs text-ash">{detail}</p>
      </div>
      <span className={cn("flex shrink-0 items-center gap-1.5 text-[0.62rem] uppercase tracking-[0.18em]", tone.cls)}>
        <tone.Icon className="size-3.5" /> {tone.text}
      </span>
    </div>
  );
}

/** Renders WhatsApp's light *bold* markup and keeps line breaks. */
function WhatsAppBubble({ text }: { text: string }) {
  return (
    <div className="bg-[#0b141a] p-4 md:p-6">
      <div className="ml-auto max-w-[92%] rounded-lg rounded-tr-none bg-[#005c4b] px-4 py-3 text-[0.82rem] leading-relaxed text-[#e9edef] shadow">
        {text.split("\n").map((line, i) => (
          <p key={i} className={line ? "" : "h-3"}>
            {line.split(/(\*[^*]+\*)/g).map((part, j) =>
              part.startsWith("*") && part.endsWith("*") ? <strong key={j}>{part.slice(1, -1)}</strong> : <span key={j}>{part}</span>
            )}
          </p>
        ))}
        <p className="mt-1 text-right text-[0.65rem] text-[#e9edef]/60">now ✓✓</p>
      </div>
    </div>
  );
}

export function Confirmation({ booking, studio, guestEmail }: { booking: ConfirmResponse; studio: Studio; guestEmail: string }) {
  const [preview, setPreview] = useState<"email" | "whatsapp" | null>(null);
  const loc = LOCATIONS[studio.location];

  function downloadICS() {
    const ics = buildICS({
      reference: booking.reference,
      title: `${booking.studioName} · Urban Nova Stays`,
      location: loc.address,
      checkIn: booking.checkIn,
      checkOut: booking.checkOut,
      url: booking.mapsUrl,
    });
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `${booking.reference}.ics` });
    a.click();
    URL.revokeObjectURL(url);
  }

  async function copyRef() {
    try {
      await navigator.clipboard.writeText(booking.reference);
      toast("Reference copied", { description: booking.reference });
    } catch {}
  }

  return (
    <div className="relative">
      <Ambient src={studio.images[0].src} className="h-[90svh]" />

      <div className="container-luxe relative pb-24 pt-32 md:pt-36">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease }} className="lg:col-span-6">
            <span className="mb-8 grid size-14 place-items-center border border-champagne text-champagne">
              <Check className="size-6" strokeWidth={1.25} />
            </span>
            <p className="eyebrow mb-5">Reservation confirmed</p>
            <h1 className="font-serif text-headline font-light">{booking.studioName} is yours.</h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-stone">
              Your confirmation is on its way to {guestEmail} and your WhatsApp. Your smart-lock PIN follows on the morning of arrival.
            </p>
          </motion.div>
          <motion.div
            className="relative aspect-[4/3] overflow-hidden lg:col-span-6"
            initial={{ opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.6, ease }}
          >
            <BlurImage src={studio.images[0].src} alt={studio.images[0].alt} fill preload sizes="(min-width: 1024px) 48vw, 100vw" className="object-cover" />
          </motion.div>
        </div>

        <div className="mt-16 grid gap-10 lg:grid-cols-12">
          <motion.section
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease, delay: 0.15 }}
            className="border border-alabaster/10 bg-obsidian-2/90 p-6 backdrop-blur md:p-10 lg:col-span-7"
          >
            <button type="button" onClick={copyRef} className="group mb-8 flex w-full items-center justify-between border border-champagne/60 px-5 py-4 text-left">
              <span>
                <span className="label block">Booking reference</span>
                <span className="mt-1 block font-mono text-2xl tracking-[0.18em] text-champagne md:text-3xl">{booking.reference}</span>
              </span>
              <Copy className="size-4 text-ash transition-colors group-hover:text-champagne" strokeWidth={1.25} />
            </button>
            <dl className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
              {[
                ["Residence", `${booking.studioName}, ${booking.locationName}`],
                ["Guests", String(booking.guests)],
                ["Check-in", `${formatLong(booking.checkIn)} · 2:00 PM`],
                ["Check-out", `${formatLong(booking.checkOut)} · 11:00 AM`],
                ["Total paid", `${formatINR(booking.total)} · ${booking.nights} night${booking.nights > 1 ? "s" : ""}, GST incl.`],
                ["Payment ID", booking.paymentId],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="label">{k}</dt>
                  <dd className="mt-1.5 break-all text-sm">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-10 flex flex-wrap gap-3">
              <Button asChild size="md">
                <a href={booking.mapsUrl} target="_blank" rel="noopener noreferrer">
                  <MapPin strokeWidth={1.25} /> Directions
                </a>
              </Button>
              <Button variant="outline" size="md" onClick={downloadICS}>
                <CalendarPlus strokeWidth={1.25} /> Add to calendar
              </Button>
              <Button asChild variant="outline" size="md">
                <a href={whatsappLink(`Hello, I've just booked ${booking.studioName} (${booking.reference}).`)} target="_blank" rel="noopener noreferrer">
                  <WhatsAppIcon /> Concierge
                </a>
              </Button>
            </div>
          </motion.section>

          <motion.aside
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease, delay: 0.3 }}
            className="lg:col-span-5"
          >
            <p className="label mb-2">Confirmations</p>
            <Status status={booking.notifications.email.status} label="Email receipt" detail={guestEmail} />
            <Status status={booking.notifications.whatsapp.status} label="WhatsApp summary" detail="Booking details & check-in instructions" />

            {booking.preview && (
              <div className="mt-8 border border-dashed border-champagne/40 p-5">
                <p className="eyebrow mb-2">Test mode</p>
                <p className="text-sm leading-relaxed text-stone">
                  Add your Resend and WhatsApp Cloud API keys to deliver these for real. Until then, preview exactly what the guest receives:
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Button variant="outline" size="sm" onClick={() => setPreview("email")}>
                    <Mail strokeWidth={1.25} /> Preview email
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setPreview("whatsapp")}>
                    <WhatsAppIcon /> Preview WhatsApp
                  </Button>
                </div>
              </div>
            )}

            <Link href="/#collection" className="mt-10 inline-block text-[0.68rem] uppercase tracking-[0.24em] text-stone transition-colors hover:text-champagne">
              ← Explore the other residences
            </Link>
          </motion.aside>
        </div>
      </div>

      {booking.preview && (
        <Dialog open={preview !== null} onOpenChange={(o) => !o && setPreview(null)}>
          <DialogContent className={cn("p-0", preview === "email" ? "max-w-2xl" : "max-w-md")}>
            <div className="border-b border-alabaster/10 px-6 py-4">
              <DialogTitle className="text-[0.7rem] font-medium uppercase tracking-[0.22em]">
                {preview === "email" ? "Email preview" : "WhatsApp preview"}
              </DialogTitle>
              <DialogDescription className="mt-1 text-xs text-ash">
                {preview === "email" ? `To ${guestEmail}` : "Sent from your WhatsApp Business number"}
              </DialogDescription>
            </div>
            {preview === "email" ? (
              <iframe title="Confirmation email preview" srcDoc={booking.preview.emailHtml} className="h-[70vh] w-full bg-obsidian" sandbox="" />
            ) : (
              <WhatsAppBubble text={booking.preview.whatsappText} />
            )}
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
