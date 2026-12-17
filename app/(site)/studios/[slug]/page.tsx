import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { JsonLd } from "@/components/layout/JsonLd";
import { StudioReviews } from "@/components/reviews/StudioReviews";
import { StudioExperience } from "@/components/studio/StudioExperience";
import { shareImage } from "@/lib/photos";
import { getPricing } from "@/lib/prices";
import { getReviewSnapshot } from "@/lib/reviews";
import { MIN_REVIEWS_FOR_RATING } from "@/lib/review-format";
import { SITE } from "@/lib/site";
import { studioStructuredData } from "@/lib/structured-data";
import { getStudio, LOCATIONS, STUDIOS, studiosByLocation } from "@/lib/studios";

export function generateStaticParams() {
  return STUDIOS.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/studios/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const studio = getStudio(slug);
  if (!studio) return {};
  return {
    title: `${studio.name}, ${LOCATIONS[studio.location].name}`,
    description: `${studio.tagline} ${studio.sqft} sq ft, sleeps ${studio.maxGuests}. Book direct for the best rate and instant confirmation.`,
    alternates: { canonical: `${SITE.url}/studios/${studio.slug}` },
    openGraph: { images: [{ url: shareImage(studio.images[0].src), width: 1200, height: 630 }] },
  };
}

// The param read lives inside Suspense so every studio link shares one
// prefetched App Shell and client navigations stay instant.
export default function StudioPage({ params }: PageProps<"/studios/[slug]">) {
  return (
    <Suspense fallback={<StudioSkeleton />}>
      <StudioContent params={params} />
    </Suspense>
  );
}

async function StudioContent({ params }: { params: PageProps<"/studios/[slug]">["params"] }) {
  const { slug } = await params;
  const studio = getStudio(slug);
  if (!studio) notFound();
  const related = studiosByLocation(studio.location).filter((s) => s.slug !== studio.slug);
  const [snapshot, pricing] = await Promise.all([getReviewSnapshot(), getPricing()]);
  const rating = snapshot.perStudio[studio.slug];
  return (
    <>
      <JsonLd data={studioStructuredData(studio, pricing, rating && rating.count >= MIN_REVIEWS_FOR_RATING ? rating : null)} />
      <StudioExperience
        studio={studio}
        related={related}
        rating={rating}
        reviewsSlot={<StudioReviews snapshot={snapshot} slug={studio.slug} name={studio.name} />}
      />
    </>
  );
}

/** The header's own layout (back link, photo, title), so the residence lands on the same shapes. */
function StudioSkeleton() {
  return (
    <div className="container-luxe flex flex-col gap-8 pb-14 pt-28 lg:min-h-[92svh] lg:gap-6" aria-busy="true" aria-label="Loading residence">
      <span className="skeleton h-4 w-36" />
      <div className="grid flex-1 items-center gap-9 lg:grid-cols-[4fr_8fr] lg:gap-12">
        <span className="skeleton block aspect-[3/2] max-lg:-mx-[clamp(1.25rem,4vw,4rem)] lg:order-2" />
        <div className="space-y-5 lg:order-1">
          <span className="skeleton block h-7 w-48" />
          <span className="skeleton block h-[clamp(2.9rem,5.4vw,5.5rem)] w-4/5" />
          <span className="skeleton block h-6 w-3/5" />
        </div>
      </div>
    </div>
  );
}
