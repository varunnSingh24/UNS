import { MessageCircle } from "lucide-react";
import { ImportForm, InviteButton, ReplyForm, ReviewToggles } from "@/components/admin/ReviewAdmin";
import { Empty, PageHeader, stayLabel, studioLabel } from "@/components/admin/ui";
import { Stars } from "@/components/reviews/Stars";
import { requireAdmin } from "@/lib/admin/auth";
import { todayInIndia } from "@/lib/booking-server";
import { formatStayMonth, SOURCE_LABELS, timeAgo } from "@/lib/review-format";
import { SITE } from "@/lib/site";
import { getStore } from "@/lib/store";

export const instant = false;

export default async function AdminReviews() {
  await requireAdmin();
  const store = getStore();
  const today = todayInIndia();
  const [reviews, past] = await Promise.all([store.listReviews({ includeHidden: true, limit: 200 }), store.list({ view: "past", limit: 100 }, today)]);
  const reviewed = new Set(reviews.map((r) => r.orderId).filter(Boolean));
  const toInvite = past.filter((b) => !reviewed.has(b.orderId) && b.reviewToken);
  const demo = reviews.some((r) => r.source === "demo");

  return (
    <>
      <PageHeader eyebrow="Guest voice" title="Reviews" />
      <p className="-mt-4 mb-10 max-w-2xl text-sm leading-relaxed text-stone">
        Reviews come only from guests who completed a stay (or from real reviews you import, labelled with where they came
        from). They publish automatically and unedited. You can reply, feature the best, or hide anything abusive. Please
        don&rsquo;t hide reviews just because they&rsquo;re critical: a few honest 4-star reviews make the 5-star ones believable.
      </p>
      {demo && <p className="mb-8 border border-dashed border-champagne/50 p-4 text-xs text-stone">Demo mode: the sample reviews below exist only for the design preview and never appear in production.</p>}

      <h2 className="mb-4 font-serif text-3xl font-light">Invite guests to review</h2>
      {toInvite.length === 0 ? (
        <Empty>No finished stays are waiting for a review. Guests are also emailed automatically the day after check-out.</Empty>
      ) : (
        <ul className="divide-y divide-alabaster/10 border-y border-alabaster/10">
          {toInvite.map((b) => {
            const link = `${SITE.url}/review/${b.reviewToken}`;
            const msg = `Hello ${b.guestName.split(" ")[0]}, thank you for staying with us at ${studioLabel(b.studioSlug)}. We'd love to hear how it went: ${link}`;
            return (
              <li key={b.orderId} className="flex flex-wrap items-center justify-between gap-4 py-4">
                <div>
                  <p className="text-sm">{b.guestName} <span className="text-ash">· {studioLabel(b.studioSlug)}</span></p>
                  <p className="text-xs text-ash">{stayLabel(b)} · {b.reviewRequestedAt ? `emailed ${timeAgo(b.reviewRequestedAt)}` : "not invited yet"}</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <InviteButton orderId={b.orderId} invited={Boolean(b.reviewRequestedAt)} />
                  <a href={`https://wa.me/${b.guestPhone}?text=${encodeURIComponent(msg)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 border border-alabaster/15 px-3 py-2 text-[0.64rem] uppercase tracking-[0.16em] text-stone hover:border-champagne hover:text-champagne">
                    <MessageCircle className="size-3.5" strokeWidth={1.5} /> WhatsApp them
                  </a>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <h2 className="mb-4 mt-14 font-serif text-3xl font-light">All reviews</h2>
      {reviews.length === 0 ? (
        <Empty>No reviews yet. They&rsquo;ll appear here as guests respond, or you can add real ones below.</Empty>
      ) : (
        <ul className="space-y-4">
          {reviews.map((r) => (
            <li key={r.id} className={`border p-6 ${r.status === "hidden" ? "border-alabaster/10 opacity-60" : "border-alabaster/10 bg-obsidian-2"}`}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <Stars value={r.rating} size={16} />
                  <p className="mt-2 text-sm">
                    {r.guestName}{r.guestCity && <span className="text-ash"> · {r.guestCity}</span>} <span className="text-ash">· {studioLabel(r.studioSlug)} · {formatStayMonth(r.stayMonth)}</span>
                  </p>
                  <p className="mt-1 text-[0.62rem] uppercase tracking-[0.18em] text-champagne">
                    {SOURCE_LABELS[r.source]}{r.status === "hidden" && <span className="ml-3 text-danger">Hidden from the site</span>}
                  </p>
                </div>
                <ReviewToggles id={r.id} status={r.status} featured={r.featured} />
              </div>
              {r.title && <p className="mt-4 font-serif text-xl">{r.title}</p>}
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-stone">{r.body}</p>
              <ReplyForm id={r.id} initial={r.hostReply} />
            </li>
          ))}
        </ul>
      )}

      <h2 className="mb-2 mt-14 font-serif text-3xl font-light">Add a real review from elsewhere</h2>
      <p className="mb-5 max-w-2xl text-sm leading-relaxed text-stone">
        Already hosted guests on Airbnb, Google or Booking.com? Copy those real reviews in so new visitors can see them. They&rsquo;re always labelled
        with where they came from, and they&rsquo;re never marked &ldquo;verified stay&rdquo; (that badge is only for guests who booked here).
      </p>
      <ImportForm />
    </>
  );
}
