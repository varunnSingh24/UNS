import { FadeUp } from "@/components/motion/Reveal";
import type { ReviewSnapshot } from "@/lib/reviews";
import { MIN_REVIEWS_FOR_RATING, roundRating } from "@/lib/review-format";
import { Stars } from "./Stars";
import { ReviewCard } from "./ReviewCard";

/** Reviews for one studio. Renders nothing until that studio has a real review. */
export function StudioReviews({ snapshot, slug, name }: { snapshot: ReviewSnapshot; slug: string; name: string }) {
  const reviews = snapshot.reviews.filter((r) => r.studioSlug === slug);
  if (reviews.length === 0) return null;
  const rating = snapshot.perStudio[slug];
  return (
    <section id="reviews" aria-labelledby="studio-reviews-title" className="border-t border-alabaster/10 py-24 md:py-32">
      <div className="container-luxe">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow mb-5">Guest reviews</p>
            <h2 id="studio-reviews-title" className="font-serif text-5xl font-light md:text-6xl">
              What guests say about {name}.
            </h2>
          </div>
          {rating && rating.count >= MIN_REVIEWS_FOR_RATING && (
            <div className="flex items-center gap-4">
              <span className="font-serif text-6xl font-light text-champagne">{roundRating(rating.average)}</span>
              <div>
                <Stars value={rating.average} size={18} />
                <p className="mt-1 text-xs uppercase tracking-[0.2em] text-ash">{rating.count} guest reviews</p>
              </div>
            </div>
          )}
        </div>
        <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
          {reviews.slice(0, 6).map((r, i) => (
            <FadeUp as="li" key={r.id} delay={i * 0.05}>
              <ReviewCard review={r} showStudio={false} />
            </FadeUp>
          ))}
        </ul>
      </div>
    </section>
  );
}
