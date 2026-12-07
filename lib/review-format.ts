// Pure helpers, safe to import from client and server code.

/** Show a rating (and averages) only once there are enough reviews for it to mean something. */
export const MIN_REVIEWS_FOR_RATING = 3;

export const TRIP_LABELS = {
  business: "Business trip",
  getaway: "Weekend getaway",
  extended: "Extended stay",
  celebration: "Celebration",
} as const;

export const SOURCE_LABELS = {
  direct: "Verified stay",
  airbnb: "via Airbnb",
  google: "via Google",
  booking: "via Booking.com",
  other: "Guest review",
  demo: "Preview sample",
} as const;

const monthFmt = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric", timeZone: "UTC" });

/** "2026-11" → "November 2026" */
export function formatStayMonth(ym: string) {
  return /^\d{4}-\d{2}$/.test(ym) ? monthFmt.format(new Date(`${ym}-01T00:00:00Z`)) : ym;
}

/** "Priya Sharma" → "Priya S." (guests are never shown with their full surname) */
export function publicName(full: string) {
  const parts = full.trim().replace(/\s+/g, " ").split(" ").filter(Boolean);
  if (parts.length === 0) return "Guest";
  const first = parts[0].slice(0, 20);
  return parts.length > 1 ? `${first} ${parts.at(-1)![0].toUpperCase()}.` : first;
}

const dateFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

/** "6 Dec 2026": a fixed date, so public pages stay valid when pre-built and never depend on the clock. */
export const formatReviewDate = (iso: string) => dateFmt.format(new Date(iso));

/** Relative time, for admin screens that render per request only. */
export function timeAgo(iso: string, now = Date.now()) {
  const days = Math.floor((now - Date.parse(iso)) / 86_400_000);
  if (days < 1) return "today";
  if (days === 1) return "yesterday";
  if (days < 14) return `${days} days ago`;
  if (days < 60) return `${Math.round(days / 7)} weeks ago`;
  return `${Math.round(days / 30)} months ago`;
}

export const roundRating = (n: number) => (Math.round(n * 10) / 10).toFixed(1);
