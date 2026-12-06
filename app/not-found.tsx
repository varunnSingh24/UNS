import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <section className="container-luxe flex min-h-[80svh] flex-col justify-center pt-24">
      <p className="eyebrow mb-6">404</p>
      <h1 className="font-serif text-headline font-light">
        This door doesn&rsquo;t open.
        <br />
        <span className="serif-italic text-champagne">Nine others do.</span>
      </h1>
      <Button asChild size="lg" className="mt-10 w-fit">
        <Link href="/#collection">View the residences</Link>
      </Button>
    </section>
  );
}
