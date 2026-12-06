import type { Metadata } from "next";
import { LegalPage } from "@/components/layout/LegalPage";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Cancellation & refunds", alternates: { canonical: "/legal/cancellation" } };

export default function Cancellation() {
  const h = SITE.cancellationHours;
  return (
    <LegalPage eyebrow="Plans change" title="Cancellation & refunds">
      <section>
        <h2>Cancelling a stay</h2>
        <ul>
          <li>
            <strong>More than {h} hours before check-in</strong> ({SITE.checkInTime} on your arrival date): free cancellation and a full refund.
          </li>
          <li>
            <strong>Within {h} hours of check-in:</strong> the first night (including GST) is retained; the rest is refunded.
          </li>
          <li>
            <strong>No-show, or leaving early:</strong> the full stay is charged.
          </li>
        </ul>
        <p className="mt-4">
          To cancel, message the concierge on WhatsApp or email <a href={`mailto:${SITE.conciergeEmail}`}>{SITE.conciergeEmail}</a> with your
          booking reference. The time your message reaches us is the time of cancellation.
        </p>
      </section>
      <section>
        <h2>Changing dates</h2>
        <p>
          Date changes requested more than {h} hours before check-in are free, subject to availability. If the new stay costs more, you pay
          the difference; if it costs less, we refund it.
        </p>
      </section>
      <section>
        <h2>How refunds are paid</h2>
        <ul>
          <li>Refunds go back to the original payment method through Razorpay.</li>
          <li>We start refunds within 2 business days. Banks usually credit them within 5–7 business days.</li>
          <li>If a payment reaches us after your dates were taken by another guest, we refund it in full automatically and offer alternatives.</li>
        </ul>
      </section>
      <section>
        <h2>Monthly stays</h2>
        <p>Stays of 30 nights or more are arranged by the concierge, and their cancellation terms are confirmed in writing at booking.</p>
      </section>
    </LegalPage>
  );
}
