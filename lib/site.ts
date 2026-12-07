// Brand-wide constants. Values marked PLACEHOLDER must be replaced before launch.
export const SITE = {
  name: "Urban Nova Stays",
  // NEXT_PUBLIC_SITE_URL wins (set it to your custom domain); otherwise use Vercel's own
  // production address so the sitemap and share previews never point at localhost.
  url:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000"),
  // Set NEXT_PUBLIC_CONCIERGE_WHATSAPP to the real concierge number (digits only, with country code).
  conciergeWhatsApp: process.env.NEXT_PUBLIC_CONCIERGE_WHATSAPP ?? "910000000000",
  /** False in production until a real number is set, so we never link to a placeholder number. */
  whatsappReady: Boolean(process.env.NEXT_PUBLIC_CONCIERGE_WHATSAPP) || process.env.NODE_ENV !== "production",
  /** Optional: your Google Business "write a review" link, offered to guests after they review us here. */
  googleReviewUrl: process.env.NEXT_PUBLIC_GOOGLE_REVIEW_URL ?? "",
  // PLACEHOLDER — set NEXT_PUBLIC_CONCIERGE_EMAIL to the real concierge inbox.
  conciergeEmail: process.env.NEXT_PUBLIC_CONCIERGE_EMAIL ?? "concierge@urbannovastays.com",
  checkInTime: "2:00 PM",
  checkOutTime: "11:00 AM",
  // Shown on invoices and legal pages. PLACEHOLDER until the env vars are set.
  legalName: process.env.NEXT_PUBLIC_LEGAL_NAME ?? "Urban Nova Stays",
  registeredAddress: process.env.NEXT_PUBLIC_REGISTERED_ADDRESS ?? "Pune, Maharashtra, India",
  gstin: process.env.NEXT_PUBLIC_GSTIN ?? "",
  policiesUpdated: "6 December 2026",
  cancellationHours: 72,
};

/** Concierge contact link: WhatsApp when a real number is configured, otherwise a pre-filled email. */
export function whatsappLink(message: string) {
  if (SITE.whatsappReady) return `https://wa.me/${SITE.conciergeWhatsApp}?text=${encodeURIComponent(message)}`;
  return `mailto:${SITE.conciergeEmail}?subject=${encodeURIComponent("Enquiry")}&body=${encodeURIComponent(message)}`;
}

export function formatPhoneForDisplay(digits: string) {
  if (digits.startsWith("91") && digits.length === 12) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  return `+${digits}`;
}
