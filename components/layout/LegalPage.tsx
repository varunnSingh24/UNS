import Link from "next/link";
import { SITE } from "@/lib/site";

const NAV = [
  { href: "/legal/terms", label: "Terms of stay" },
  { href: "/legal/cancellation", label: "Cancellation & refunds" },
  { href: "/legal/privacy", label: "Privacy" },
  { href: "/contact", label: "Contact" },
];

/**
 * Shared shell for policy pages. DRAFT COPY: have these reviewed by your
 * lawyer before launch; Razorpay checks them during account activation.
 */
export function LegalPage({ title, eyebrow, children }: { title: string; eyebrow: string; children: React.ReactNode }) {
  return (
    <article className="container-luxe pb-24 pt-36 md:pb-32 md:pt-44">
      <div className="grid gap-12 lg:grid-cols-12">
        <aside className="min-w-0 lg:col-span-3">
          <nav aria-label="Policies" className="lg:sticky lg:top-32">
            <ul className="flex flex-wrap gap-x-6 gap-y-3 lg:flex-col">
              {NAV.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="inline-block py-1.5 text-[0.68rem] uppercase tracking-[0.22em] text-stone transition-colors hover:text-champagne">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
        <div className="min-w-0 break-words lg:col-span-8 lg:col-start-5">
          <p className="eyebrow mb-5">{eyebrow}</p>
          <h1 className="font-serif text-5xl font-light md:text-7xl">{title}</h1>
          <p className="mt-5 text-xs uppercase tracking-[0.2em] text-ash">Last updated {SITE.policiesUpdated}</p>
          <div className="mt-14 space-y-12 text-[0.95rem] leading-[1.8] text-stone [&_a]:text-champagne [&_a]:underline-offset-4 hover:[&_a]:underline [&_h2]:mb-4 [&_h2]:font-serif [&_h2]:text-3xl [&_h2]:font-light [&_h2]:text-alabaster [&_li]:pl-1 [&_strong]:font-medium [&_strong]:text-alabaster [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
            {children}
          </div>
        </div>
      </div>
    </article>
  );
}
