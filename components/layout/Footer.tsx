import { ArrowUpRight, Mail, MapPin } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SITE, whatsappLink } from "@/lib/site";
import { LOCATIONS } from "@/lib/studios";
import { FooterWordmark } from "./FooterWordmark";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { Wordmark } from "./Wordmark";

const COLS = [
  {
    title: "Residences",
    links: [
      { label: "All 9 studios", href: "/#collection" },
      { label: "Lodha Belmondo", href: "/#locations" },
      { label: "Vishal Nagar", href: "/#locations" },
      { label: "Monthly stays", href: "#concierge" },
    ],
  },
  {
    title: "Stay with us",
    links: [
      { label: "The experience", href: "/#experience" },
      { label: "Direct booking promise", href: "/#promise" },
      { label: "Guest stories", href: "/#stories" },
      { label: "Corporate partnerships", href: "#concierge" },
    ],
  },
];

/** Stylised map of west Pune: river, expressway and our two addresses. */
function PuneMap() {
  return (
    <svg viewBox="0 0 400 260" className="h-auto w-full" role="img" aria-labelledby="map-title">
      <title id="map-title">Map showing Lodha Belmondo to the north-west of Vishal Nagar, Pune</title>
      <defs>
        <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" fill="none" stroke="currentColor" strokeOpacity="0.06" />
        </pattern>
      </defs>
      <rect width="400" height="260" fill="url(#grid)" className="text-alabaster" />
      {/* Pawana / Mula rivers */}
      <path d="M-10 150 C60 120 110 170 170 150 S280 110 410 140" fill="none" stroke="#C8A97E" strokeOpacity="0.28" strokeWidth="1.5" />
      <path d="M180 260 C200 220 240 210 260 180 S300 150 320 120" fill="none" stroke="#C8A97E" strokeOpacity="0.18" strokeWidth="1" />
      {/* Expressway */}
      <path d="M0 40 L120 70 L230 120 L410 175" fill="none" stroke="#F6F4F0" strokeOpacity="0.22" strokeDasharray="2 6" />
      <text x="300" y="168" fill="#F6F4F0" fillOpacity="0.35" fontSize="8" letterSpacing="2">EXPRESSWAY</text>
      <text x="40" y="200" fill="#F6F4F0" fillOpacity="0.25" fontSize="8" letterSpacing="2">HINJEWADI</text>
      <text x="300" y="225" fill="#F6F4F0" fillOpacity="0.25" fontSize="8" letterSpacing="2">BANER</text>
      {/* Belmondo */}
      <g transform="translate(92 62)">
        <circle r="14" fill="#C8A97E" fillOpacity="0.1">
          <animate attributeName="r" values="6;18;6" dur="3.2s" repeatCount="indefinite" />
          <animate attributeName="fill-opacity" values="0.25;0;0.25" dur="3.2s" repeatCount="indefinite" />
        </circle>
        <circle r="4" fill="#C8A97E" />
        <text x="12" y="-8" fill="#F6F4F0" fontSize="11" letterSpacing="1.5">LODHA BELMONDO</text>
      </g>
      {/* Vishal Nagar */}
      <g transform="translate(262 196)">
        <circle r="14" fill="#C8A97E" fillOpacity="0.1">
          <animate attributeName="r" values="6;18;6" dur="3.2s" begin="1.6s" repeatCount="indefinite" />
          <animate attributeName="fill-opacity" values="0.25;0;0.25" dur="3.2s" begin="1.6s" repeatCount="indefinite" />
        </circle>
        <circle r="4" fill="#C8A97E" />
        <text x="-104" y="-10" fill="#F6F4F0" fontSize="11" letterSpacing="1.5">VISHAL NAGAR</text>
      </g>
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="relative border-t border-alabaster/10 bg-obsidian">
      {/* Concierge call-to-action */}
      <section id="concierge" className="container-luxe grid gap-14 py-24 md:py-32 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7">
          <p className="eyebrow mb-6">Concierge · Any hour</p>
          <h2 className="font-serif text-headline font-light">
            A real person,
            <br />
            <span className="serif-italic text-champagne">one message away.</span>
          </h2>
          <p className="mt-8 max-w-xl text-base leading-relaxed text-stone">
            Early check-in, an airport car, a monthly rate for your team or a table at the best restaurant in Baner.
            Message your concierge on WhatsApp and it&rsquo;s handled.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <a href={whatsappLink("Hello Urban Nova concierge, I'd like help planning a stay.")} target="_blank" rel="noopener noreferrer">
                {SITE.whatsappReady ? <WhatsAppIcon /> : <Mail strokeWidth={1.25} />} {SITE.whatsappReady ? "Chat on WhatsApp" : "Message the concierge"}
              </a>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href={`mailto:${SITE.conciergeEmail}`} aria-label={`Email ${SITE.conciergeEmail}`}>
                <Mail strokeWidth={1.25} /> <span className="sm:hidden">Email us</span>
                <span className="hidden normal-case tracking-[0.08em] sm:inline">{SITE.conciergeEmail}</span>
              </a>
            </Button>
          </div>
        </div>
        <div className="min-w-0 lg:col-span-5">
          <div className="border border-alabaster/10 p-4">
            <PuneMap />
          </div>
          <ul className="mt-6 grid gap-6 sm:grid-cols-2">
            {Object.values(LOCATIONS).map((loc) => (
              <li key={loc.id}>
                <a href={loc.mapsUrl} target="_blank" rel="noopener noreferrer" className="group block">
                  <span className="flex items-center gap-2 text-[0.7rem] uppercase tracking-[0.22em] text-alabaster">
                    <MapPin className="size-3.5 text-champagne" strokeWidth={1.5} /> {loc.name}
                    <ArrowUpRight className="size-3.5 text-ash transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-champagne" />
                  </span>
                  <span className="mt-2 block text-sm leading-relaxed text-ash">{loc.address}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="container-luxe grid gap-12 border-t border-alabaster/10 py-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <Wordmark />
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-ash">
            Nine architect-designed studio residences across Pune. Hotel-grade service, the privacy of your own address.
          </p>
        </div>
        {COLS.map((col) => (
          <div key={col.title} className="md:col-span-2">
            <p className="label mb-5">{col.title}</p>
            <ul className="space-y-3">
              {col.links.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="inline-block py-1 text-sm text-stone transition-colors hover:text-champagne">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div className="md:col-span-3">
          <p className="label mb-5">House hours</p>
          <ul className="space-y-3 text-sm text-stone">
            <li>Check-in from {SITE.checkInTime}</li>
            <li>Check-out by {SITE.checkOutTime}</li>
            <li>Concierge 24 / 7 on WhatsApp</li>
          </ul>
        </div>
      </div>

      <FooterWordmark />
      <div className="container-luxe flex flex-col gap-4 border-t border-alabaster/10 py-8 text-xs text-ash md:flex-row md:items-center md:justify-between">
        <p>© 2026 {SITE.legalName}. All rights reserved.</p>
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          {[
            ["Terms", "/legal/terms"],
            ["Cancellation & refunds", "/legal/cancellation"],
            ["Privacy", "/legal/privacy"],
            ["Contact", "/contact"],
          ].map(([label, href]) => (
            <li key={href}>
              <Link href={href} className="inline-block py-1.5 transition-colors hover:text-champagne">
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
