import { ArrowRight, MessageCircle } from "lucide-react";
import Link from "next/link";
import { FadeUp, LineReveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/button";
import { MIN_REVIEWS_FOR_RATING } from "@/lib/review-format";
import type { ReviewSnapshot } from "@/lib/reviews";
import { whatsappLink } from "@/lib/site";
import { RatingSummary } from "./RatingSummary";
import { ReviewCard } from "./ReviewCard";

/**
 * Guest stories. Only ever shows real data from the database: with no reviews yet it says so
 * honestly, and explains how reviews will arrive, rather than inventing any.
 */
export function ReviewsSection({ snapshot }: { snapshot: ReviewSnapshot }) {
  const { reviews, overall } = snapshot;
  const demo = reviews.some((r) => r.source === "demo");
  const [lead, ...rest] = reviews;

  return (
    <section id="stories" aria-labelledby="stories-title" className="container-luxe py-24 md:py-36">
      <div className="mb-14 grid gap-8 md:mb-20 md:grid-cols-12 md:items-end">
        <div className="md:col-span-7">
          <p className="eyebrow mb-6">05 — Guest stories</p>
          <LineReveal
            id="stories-title"
            className="font-serif text-headline font-light"
            lines={["In their words.", <span key="b" className="serif-italic text-champagne">Not ours.</span>]}
          />
        </div>
        <FadeUp className="text-base leading-relaxed text-stone md:col-span-4 md:col-start-9">
          Every review here is from a real guest, published exactly as written, and answered by our team. Reviews from
          stays booked with us carry a &ldquo;Verified stay&rdquo; badge; any from elsewhere say where they came from.
        </FadeUp>
      </div>

      {demo && (
        <p className="mb-8 border border-dashed border-champagne/50 p-4 text-xs leading-relaxed text-stone">
          <strong className="text-champagne">Demo preview.</strong> These are sample reviews so you can see the design. They are
          never created in production. Real reviews appear here only after real guests stay.
        </p>
      )}

      {reviews.length === 0 ? (
        <FadeUp className="grid gap-px border border-alabaster/10 bg-alabaster/10 md:grid-cols-12">
          <div className="bg-obsidian-2 p-8 md:col-span-7 md:p-12">
            <p className="font-serif text-4xl font-light leading-tight md:text-5xl">
              We&rsquo;re new, and we intend to <span className="serif-italic text-champagne">earn every review.</span>
            </p>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-stone">
              No bought reviews, no borrowed ones. After each stay we ask the guest, personally, how it went. Their words
              appear here as written, with a reply from the team who looked after them.
            </p>
          </div>
          <div className="flex flex-col justify-between gap-8 bg-obsidian-2 p-8 md:col-span-5 md:p-12">
            <p className="text-sm leading-relaxed text-stone">
              Be among our first guests, and tell us honestly what we got right. Or message us first. A real person will answer.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="md">
                <Link href="/#collection">
                  Choose your studio <ArrowRight strokeWidth={1.25} />
                </Link>
              </Button>
              <Button asChild size="md" variant="outline">
                <a href={whatsappLink("Hello, I have a question before booking.")} target="_blank" rel="noopener noreferrer">
                  <MessageCircle strokeWidth={1.25} /> Ask us anything
                </a>
              </Button>
            </div>
          </div>
        </FadeUp>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="min-w-0 lg:col-span-4">
            {overall.count >= MIN_REVIEWS_FOR_RATING ? (
              <RatingSummary summary={overall} />
            ) : (
              <div className="border border-alabaster/10 bg-obsidian-2 p-8 md:p-10">
                <p className="font-serif text-6xl font-light text-champagne">{overall.count}</p>
                <p className="mt-3 text-xs uppercase tracking-[0.2em] text-ash">guest {overall.count === 1 ? "review" : "reviews"}</p>
                <p className="mt-6 text-sm leading-relaxed text-stone">
                  We show an overall rating once we have {MIN_REVIEWS_FOR_RATING} reviews, so it means something.
                </p>
              </div>
            )}
          </div>
          <div className="grid min-w-0 grid-cols-1 gap-6 lg:col-span-8 lg:gap-8">
            <FadeUp>
              <ReviewCard review={lead} large />
            </FadeUp>
            {rest.length > 0 && (
              <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
                {rest.slice(0, 4).map((r, i) => (
                  <FadeUp as="li" key={r.id} delay={i * 0.06}>
                    <ReviewCard review={r} />
                  </FadeUp>
                ))}
              </ul>
            )}
            {reviews.length > 5 && (
              <p className="text-sm text-ash">
                Showing 5 of {reviews.length} reviews. Open any studio to read what guests said about it.
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
