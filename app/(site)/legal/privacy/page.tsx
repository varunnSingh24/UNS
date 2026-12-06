import type { Metadata } from "next";
import { LegalPage } from "@/components/layout/LegalPage";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy", alternates: { canonical: "/legal/privacy" } };

export default function Privacy() {
  return (
    <LegalPage eyebrow="Your data" title="Privacy policy">
      <section>
        <p>
          {SITE.legalName} is the data fiduciary for information you share with us through this website, under India&rsquo;s Digital Personal
          Data Protection Act, 2023. This policy explains what we collect, why, and your choices.
        </p>
      </section>
      <section>
        <h2>What we collect</h2>
        <ul>
          <li><strong>Booking details:</strong> your name, email, WhatsApp number, stay dates, number of guests and any special requests.</li>
          <li><strong>Payment references:</strong> order and payment IDs from Razorpay. We never see or store your card, UPI or bank details.</li>
          <li><strong>Check-in identity:</strong> the ID documents required by law at arrival, collected by our team and not through this website.</li>
          <li><strong>Technical data:</strong> standard server logs (IP address, browser) kept for security and fraud prevention.</li>
        </ul>
      </section>
      <section>
        <h2>How we use it</h2>
        <ul>
          <li>To confirm and manage your stay, including sending confirmations and arrival instructions by email and WhatsApp.</li>
          <li>To answer your requests through the concierge.</li>
          <li>To meet legal, tax and police-reporting obligations.</li>
        </ul>
        <p className="mt-4">We do not sell your data or use it for third-party advertising. This site uses no tracking or advertising cookies.</p>
      </section>
      <section>
        <h2>Who processes it for us</h2>
        <ul>
          <li>Razorpay, for payments.</li>
          <li>Resend, for confirmation emails.</li>
          <li>Meta (WhatsApp Business Platform), for WhatsApp messages.</li>
          <li>Our hosting and database providers.</li>
        </ul>
      </section>
      <section>
        <h2>How long we keep it</h2>
        <p>Booking and invoice records are kept for eight years to meet tax law. Other data is deleted when no longer needed.</p>
      </section>
      <section>
        <h2>Your rights</h2>
        <p>
          You can ask to access, correct or erase your personal data, or withdraw consent, by emailing{" "}
          <a href={`mailto:${SITE.conciergeEmail}`}>{SITE.conciergeEmail}</a>. We respond within 30 days. If you are unsatisfied, you may
          complain to the Data Protection Board of India.
        </p>
      </section>
    </LegalPage>
  );
}
