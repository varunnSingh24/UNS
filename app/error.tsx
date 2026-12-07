"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Nav } from "@/components/layout/Nav";
import { Button } from "@/components/ui/button";
import { SITE, whatsappLink } from "@/lib/site";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <>
    <Nav />
    <main id="main">
    <section className="container-luxe flex min-h-[80svh] flex-col justify-center pt-24">
      <p className="eyebrow mb-6">A brief interruption</p>
      <h1 className="font-serif text-headline font-light">
        Something went quiet.
        <br />
        <span className="serif-italic text-champagne">We&rsquo;re on it.</span>
      </h1>
      <p className="mt-6 max-w-lg text-base leading-relaxed text-stone">
        This page didn&rsquo;t load as it should. Try again, or message the concierge and we&rsquo;ll take your booking personally.
      </p>
      <div className="mt-10 flex flex-wrap gap-3">
        <Button size="lg" onClick={() => retry()}>
          Try again
        </Button>
        <Button asChild size="lg" variant="outline">
          <a href={whatsappLink("Hello, the website had a problem. Could you help me book?")} target="_blank" rel="noopener noreferrer">
            {SITE.whatsappReady ? "WhatsApp the concierge" : "Email the concierge"}
          </a>
        </Button>
        <Button asChild size="lg" variant="ghost">
          <Link href="/">Home</Link>
        </Button>
      </div>
    </section>
    </main>
    </>
  );
}
