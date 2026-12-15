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

function StudioSkeleton() {
  return (
    <div className="relative h-[92svh] min-h-[620px] animate-pulse bg-obsidian-2" aria-busy="true" aria-label="Loading residence">
      <div className="container-luxe flex h-full flex-col justify-end gap-5 pb-14">
        <div className="h-4 w-40 bg-alabaster/5" />
        <div className="h-20 w-2/3 bg-alabaster/5" />
        <div className="h-6 w-1/2 bg-alabaster/5" />
      </div>
    </div>
  );
}
