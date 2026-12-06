import Link from "next/link";
import { cn } from "@/lib/utils";

export function Wordmark({ className }: { className?: string }) {
  return (
    <Link href="/" aria-label="Urban Nova Stays, home" className={cn("group -my-3 inline-flex shrink-0 items-baseline gap-2.5 whitespace-nowrap py-3", className)}>
      <span className="font-serif text-[1.1rem] font-light uppercase leading-none tracking-[0.26em] sm:text-[1.35rem] sm:tracking-[0.34em] text-alabaster transition-colors duration-500 group-hover:text-champagne-soft">
        Urban Nova
      </span>
      <span className="text-[0.5rem] font-medium uppercase tracking-[0.4em] text-champagne sm:text-[0.55rem] sm:tracking-[0.5em]">Stays</span>
    </Link>
  );
}
