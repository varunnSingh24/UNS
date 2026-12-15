import { Amenities } from "@/components/home/Amenities";
import { Collection } from "@/components/home/Collection";
import { DualLocation } from "@/components/home/DualLocation";
import { Hero } from "@/components/home/Hero";
import { Hosts } from "@/components/home/Hosts";
import { Intro } from "@/components/home/Intro";
import { Manifesto } from "@/components/home/Manifesto";
import { Marquee } from "@/components/home/Marquee";
import { SignatureShowcase } from "@/components/home/SignatureShowcase";
import { Trust } from "@/components/home/Trust";
import { JsonLd } from "@/components/layout/JsonLd";
import { ReviewsSection } from "@/components/reviews/ReviewsSection";
import { getPricing } from "@/lib/prices";
import { getReviewSnapshot } from "@/lib/reviews";
import { MIN_REVIEWS_FOR_RATING } from "@/lib/review-format";
import { homeStructuredData } from "@/lib/structured-data";

export default async function Home() {
  const [snapshot, pricing] = await Promise.all([getReviewSnapshot(), getPricing()]);
  const { overall, perStudio, hosted } = snapshot;
  return (
    <>
      <JsonLd data={homeStructuredData(pricing, overall.count >= MIN_REVIEWS_FOR_RATING ? { average: overall.average, count: overall.count } : null)} />
      <Intro />
      <Hero proof={overall.count >= MIN_REVIEWS_FOR_RATING ? { average: overall.average, count: overall.count } : null} />
      <Manifesto hostedStays={hosted.stays} />
      <DualLocation />
      <Collection ratings={perStudio} />
      <SignatureShowcase />
      <Amenities />
      <Marquee />
      <ReviewsSection snapshot={snapshot} />
      <Hosts />
      <Trust />
    </>
  );
}
