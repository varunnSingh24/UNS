import type { Metadata } from "next";
import { LegalPage } from "@/components/layout/LegalPage";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Terms of stay", alternates: { canonical: "/legal/terms" } };

export default function Terms() {
  return (
    <LegalPage eyebrow="House terms" title="Terms of stay">
      <section>
        <p>
          These terms apply to every reservation made on this website with {SITE.legalName} (&ldquo;Urban Nova Stays&rdquo;, &ldquo;we&rdquo;).
          By completing a booking you agree to them, together with our <a href="/legal/cancellation">cancellation &amp; refund policy</a> and{" "}
          <a href="/legal/privacy">privacy policy</a>.
        </p>
      </section>
      <section>
        <h2>Your reservation</h2>
        <ul>
          <li>A booking is confirmed only once payment succeeds and you receive a reference in the format UNS-YYYY-XXXX by email and WhatsApp.</li>
          <li>Rates are per studio per night. The total shown at checkout includes GST at the applicable rate. There are no cleaning or service fees.</li>
          <li>The guest who books must be at least 18 years old and present at check-in.</li>
          <li>The number of guests may not exceed the maximum stated for the studio.</li>
        </ul>
      </section>
      <section>
        <h2>Arrival and departure</h2>
        <ul>
          <li>Check-in is from {SITE.checkInTime}; check-out is by {SITE.checkOutTime}. Early check-in and late check-out are subject to availability; ask the concierge.</li>
          <li>Every guest must present a valid government photo ID at or before check-in. Foreign nationals must provide a passport and visa, as required for Form C reporting.</li>
          <li>Your smart-lock PIN is sent on WhatsApp on the morning of arrival, once ID verification is complete.</li>
        </ul>
      </section>
      <section>
        <h2>House rules</h2>
        <ul>
          <li>No parties, events or commercial shoots without written permission.</li>
          <li>No smoking indoors. A deep-cleaning charge applies if this rule is broken.</li>
          <li>Quiet hours are 10 PM to 7 AM, and residents&rsquo; association rules at each building apply.</li>
          <li>Guests are responsible for damage beyond normal wear during their stay.</li>
        </ul>
      </section>
      <section>
        <h2>Changes on our side</h2>
        <p>
          If a studio becomes unavailable for reasons beyond our control (for example, essential repairs), we will offer an equal or better
          studio, or a full refund, at your choice.
        </p>
      </section>
      <section>
        <h2>Liability and law</h2>
        <p>
          To the extent permitted by law, our liability for any reservation is limited to the amount paid for it. These terms are governed by
          the laws of India, and the courts of Pune, Maharashtra have exclusive jurisdiction.
        </p>
      </section>
      <section>
        <h2>Contact</h2>
        <p>
          {SITE.legalName}, {SITE.registeredAddress}
          {SITE.gstin && <>. GSTIN {SITE.gstin}</>}. Email <a href={`mailto:${SITE.conciergeEmail}`}>{SITE.conciergeEmail}</a>.
        </p>
      </section>
    </LegalPage>
  );
}
