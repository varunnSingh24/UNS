import type { Metadata } from "next";
import Link from "next/link";
import { Nav } from "@/components/layout/Nav";
import { Magnetic } from "@/components/motion/Magnetic";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <>
    <Nav />
    <main id="main">
    <section className="container-luxe flex min-h-[80svh] flex-col justify-center pt-24">
      <p className="eyebrow mb-6">404</p>
      <h1 className="font-serif text-headline font-light">
        This door doesn&rsquo;t open.
        <br />
        <span className="serif-italic text-champagne">Nine others do.</span>
      </h1>
      <Magnetic className="mt-10 w-fit">
        <Button asChild size="lg">
          <Link href="/#collection">View the residences</Link>
        </Button>
      </Magnetic>
    </section>
    </main>
    </>
  );
}
