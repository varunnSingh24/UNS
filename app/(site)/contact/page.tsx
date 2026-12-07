import { Mail, MapPin } from "lucide-react";
import type { Metadata } from "next";
import { LegalPage } from "@/components/layout/LegalPage";
import { WhatsAppIcon } from "@/components/layout/WhatsAppIcon";
import { Button } from "@/components/ui/button";
import { formatPhoneForDisplay, SITE, whatsappLink } from "@/lib/site";
import { LOCATIONS } from "@/lib/studios";

export const metadata: Metadata = { title: "Contact", alternates: { canonical: "/contact" } };

export default function Contact() {
  return (
    <LegalPage eyebrow="Concierge · Any hour" title="Contact us">
      <section>
        <p>The fastest way to reach us is WhatsApp. A real person replies, any hour, usually within minutes.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <a href={whatsappLink("Hello Urban Nova concierge.")} target="_blank" rel="noopener noreferrer" className="!text-obsidian !no-underline">
              {SITE.whatsappReady ? <><WhatsAppIcon /> {formatPhoneForDisplay(SITE.conciergeWhatsApp)}</> : <><Mail strokeWidth={1.25} /> Message the concierge</>}
            </a>
          </Button>
          <Button asChild size="lg" variant="outline">
            <a href={`mailto:${SITE.conciergeEmail}`} aria-label={`Email ${SITE.conciergeEmail}`} className="!text-alabaster !no-underline">
              <Mail strokeWidth={1.25} /> <span className="sm:hidden">Email us</span>
              <span className="hidden normal-case tracking-[0.08em] sm:inline">{SITE.conciergeEmail}</span>
            </a>
          </Button>
        </div>
      </section>
      <section>
        <h2>Residences</h2>
        <ul className="!list-none !pl-0">
          {Object.values(LOCATIONS).map((l) => (
            <li key={l.id} className="!pl-0">
              <a href={l.mapsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-start gap-3">
                <MapPin className="mt-1.5 size-4 shrink-0" strokeWidth={1.25} /> {l.name}: {l.address}
              </a>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2>Registered business</h2>
        <p>
          {SITE.legalName}
          <br />
          {SITE.registeredAddress}
          {SITE.gstin && (
            <>
              <br />
              GSTIN {SITE.gstin}
            </>
          )}
        </p>
      </section>
    </LegalPage>
  );
}
