// Brand-wide constants. Values marked PLACEHOLDER must be replaced before launch.
export const SITE = {
  name: "Urban Nova Stays",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  // PLACEHOLDER — set NEXT_PUBLIC_CONCIERGE_WHATSAPP to the real concierge number (digits only, with country code).
  conciergeWhatsApp: process.env.NEXT_PUBLIC_CONCIERGE_WHATSAPP ?? "910000000000",
  // PLACEHOLDER — set NEXT_PUBLIC_CONCIERGE_EMAIL to the real concierge inbox.
  conciergeEmail: process.env.NEXT_PUBLIC_CONCIERGE_EMAIL ?? "concierge@urbannovastays.com",
  checkInTime: "2:00 PM",
  checkOutTime: "11:00 AM",
};

export function whatsappLink(message: string) {
  return `https://wa.me/${SITE.conciergeWhatsApp}?text=${encodeURIComponent(message)}`;
}

export function formatPhoneForDisplay(digits: string) {
  if (digits.startsWith("91") && digits.length === 12) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  return `+${digits}`;
}
