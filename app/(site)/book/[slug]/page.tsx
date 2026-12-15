import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Checkout } from "@/components/booking/Checkout";
import { getStudio, STUDIOS } from "@/lib/studios";

export const metadata: Metadata = {
  title: "Reserve your stay",
  robots: { index: false },
};

export function generateStaticParams() {
  return STUDIOS.map((s) => ({ slug: s.slug }));
}

// Both the param and the query string (dates, guests) are URL data, so the
// checkout renders inside Suspense behind a quiet skeleton.
export default function BookPage({ params }: PageProps<"/book/[slug]">) {
  return (
    <Suspense fallback={<CheckoutSkeleton />}>
      <CheckoutContent params={params} />
    </Suspense>
  );
}

async function CheckoutContent({ params }: { params: PageProps<"/book/[slug]">["params"] }) {
  const { slug } = await params;
  const studio = getStudio(slug);
  if (!studio) notFound();
  return <Checkout studio={studio} />;
}

function CheckoutSkeleton() {
  return (
    <div className="container-luxe grid animate-pulse gap-12 pb-24 pt-[8.25rem] md:pt-[9.25rem] lg:grid-cols-12" aria-busy="true" aria-label="Loading checkout">
      <div className="space-y-6 lg:col-span-7">
        <div className="h-20 bg-alabaster/5 lg:hidden" />
        <div className="h-14 bg-alabaster/5" />
        <div className="h-[420px] bg-alabaster/5" />
      </div>
      <div className="h-[560px] bg-alabaster/5 lg:col-span-5" />
    </div>
  );
}
