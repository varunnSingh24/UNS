import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Checkout } from "@/components/booking/Checkout";
import { CalendarSkeleton } from "@/components/booking/RangeCalendar";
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

/** Laid out exactly like the checkout's first step, so the real page fades in over the same shapes. */
function CheckoutSkeleton() {
  return (
    <div className="container-luxe pb-24 pt-24 md:pt-28" aria-busy="true" aria-label="Loading checkout">
      <div className="mb-3 py-2 text-[0.68rem] text-transparent">
        <span className="skeleton inline-block w-44">&nbsp;</span>
      </div>
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-7">
          <div className="mb-5 flex items-center gap-4 border border-alabaster/10 bg-obsidian-2 p-3 lg:hidden">
            <span className="skeleton size-14 shrink-0" />
            <span className="flex-1 space-y-2">
              <span className="skeleton block h-4 w-2/3" />
              <span className="skeleton block h-3 w-1/2" />
            </span>
          </div>
          <div className="flex gap-6 border-y border-alabaster/10 py-4">
            {[0, 1, 2].map((i) => (
              <span key={i} className="flex flex-1 items-center gap-3">
                <span className="skeleton size-6 shrink-0" />
                <span className="skeleton hidden h-2.5 w-20 sm:block" />
              </span>
            ))}
          </div>
          <div className="mt-7 md:mt-8">
            <div className="mb-5 flex items-end justify-between gap-6 md:mb-6">
              <span className="skeleton h-8 w-56 md:h-9" />
              <span className="skeleton hidden h-9 w-40 sm:block" />
            </div>
            <div className="border border-alabaster/10 p-4 md:p-6">
              <CalendarSkeleton legend />
            </div>
          </div>
        </div>
        <div className="lg:col-span-5">
          <div className="border border-alabaster/10 bg-obsidian-2">
            <span className="skeleton block aspect-[4/3]" />
            <div className="space-y-4 p-6 md:p-8">
              <span className="skeleton block h-3 w-40" />
              <span className="skeleton block h-9 w-3/5" />
              <span className="skeleton mt-6 block h-16" />
              <span className="skeleton block h-24" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
