import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ReviewForm } from "@/components/reviews/ReviewForm";
import { ReviewCard } from "@/components/reviews/ReviewCard";
import { BlurImage } from "@/components/ui/blur-image";
import { Button } from "@/components/ui/button";
import { todayInIndia } from "@/lib/booking-server";
import { dayNumber, formatShort } from "@/lib/dates";
import { publicName } from "@/lib/review-format";
import { SITE } from "@/lib/site";
import { getStore, NotConfiguredError } from "@/lib/store";
import { getStudio, LOCATIONS } from "@/lib/studios";

export const metadata: Metadata = { title: "Review your stay", robots: { index: false, follow: false } };

export default function ReviewPage({ params }: PageProps<"/review/[token]">) {
  return (
    <Suspense
      fallback={
        <div className="container-luxe pb-24 pt-44" aria-busy="true" aria-label="Loading">
          <div className="skeleton h-14 w-2/3" />
          <div className="skeleton mt-6 h-5 w-1/2" />
        </div>
      }
    >
      <ReviewContent params={params} />
    </Suspense>
  );
}

/** Request-time check (this page renders per request inside Suspense). */
const isRecent = (iso: string) => Date.now() - Date.parse(iso) < 15 * 60_000;

function Message({ title, body, children }: { title: string; body: string; children?: React.ReactNode }) {
  return (
    <section className="container-luxe flex min-h-[70svh] flex-col justify-center pb-24 pt-40">
      <p className="eyebrow mb-6">Your review</p>
      <h1 className="font-serif text-5xl font-light md:text-6xl">{title}</h1>
      <p className="mt-6 max-w-xl text-base leading-relaxed text-stone">{body}</p>
      <div className="mt-10">{children}</div>
    </section>
  );
}

async function ReviewContent({ params }: { params: PageProps<"/review/[token]">["params"] }) {
  const { token } = await params;
  let booking, existing;
  try {
    const store = getStore();
    booking = await store.getByReviewToken(token);
    existing = booking ? await store.getReviewByOrder(booking.orderId) : null;
  } catch (err) {
    if (!(err instanceof NotConfiguredError)) console.error("[review page]", err);
    return <Message title="We can't open reviews right now." body="Please try again in a little while. Thank you for your patience." />;
  }
  const studio = booking && getStudio(booking.studioSlug);

  if (!booking || !studio) {
    return (
      <Message title="This link isn't valid." body="Please use the personal link from your email. If it still doesn't work, tell us and we'll sort it out.">
        <Button asChild variant="outline"><Link href="/contact">Contact us</Link></Button>
      </Message>
    );
  }
  if (dayNumber(booking.checkOut) >= dayNumber(todayInIndia())) {
    return (
      <Message title="Your review opens after check-out." body={`We'll be glad to hear about ${studio.name} once your stay ends on ${formatShort(booking.checkOut)}. We'll send you a reminder.`} />
    );
  }
  if (existing) {
    // The site refreshes the moment a review is saved, so this is also what a guest sees right after publishing.
    const justNow = isRecent(existing.createdAt);
    return (
      <section className="container-luxe pb-24 pt-40">
        <p className="eyebrow mb-6">{justNow ? "Published" : "Your review"}</p>
        <h1 className="font-serif text-5xl font-light md:text-6xl">{justNow ? "Thank you. It means a great deal." : "Already shared. Thank you."}</h1>
        <p className="mt-6 max-w-xl text-base leading-relaxed text-stone">
          Your review is live now, marked as a verified stay. Someone from our team reads every one, and we&rsquo;ll reply to you personally
          {existing.rating <= 3 ? ", and we'll look hard at what we can do better" : ""}.
        </p>
        <div className="mt-10 max-w-3xl"><ReviewCard review={existing} /></div>
        {SITE.googleReviewUrl && (
          <a href={SITE.googleReviewUrl} target="_blank" rel="noopener noreferrer" className="mt-8 inline-flex items-center gap-2 text-[0.7rem] uppercase tracking-[0.22em] text-champagne hover:underline">
            If you like, share it on Google too <ArrowUpRight className="size-4" strokeWidth={1.25} />
          </a>
        )}
      </section>
    );
  }

  const loc = LOCATIONS[studio.location];
  return (
    <section className="container-luxe pb-24 pt-36 md:pt-44">
      <div className="grid gap-14 lg:grid-cols-12">
        <aside className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <div className="relative aspect-[4/3] overflow-hidden">
              <BlurImage src={studio.images[0].src} alt={studio.images[0].alt} fill sizes="(min-width: 1024px) 30vw, 100vw" className="object-cover" />
            </div>
            <p className="label mt-6">{studio.code} · {loc.name}</p>
            <p className="mt-2 font-serif text-3xl font-light">{studio.name}</p>
            <p className="mt-1 text-sm text-ash">{formatShort(booking.checkIn)} – {formatShort(booking.checkOut)}</p>
            <p className="mt-8 border-t border-alabaster/10 pt-6 text-sm leading-relaxed text-stone">
              Your review is published exactly as written, with your name as you choose to show it, and marked as a verified stay. A real person on our team reads it and replies.
            </p>
          </div>
        </aside>
        <div className="lg:col-span-7 lg:col-start-6">
          <p className="eyebrow mb-5">Welcome back, {booking.guestName.split(" ")[0]}</p>
          <h1 className="mb-12 font-serif text-5xl font-light md:text-6xl">How was your stay?</h1>
          <ReviewForm
            token={token}
            studioName={studio.name}
            stayLabel={`${studio.name} · ${formatShort(booking.checkIn)} – ${formatShort(booking.checkOut)}`}
            defaultName={publicName(booking.guestName)}
            googleUrl={SITE.googleReviewUrl}
          />
        </div>
      </div>
    </section>
  );
}
