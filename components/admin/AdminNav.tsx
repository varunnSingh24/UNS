"use client";

import { CalendarRange, ExternalLink, IndianRupee, LayoutDashboard, ListChecks, LogOut, Star } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { pillSpring } from "@/components/ui/pill-group";
import { logout } from "@/lib/admin/actions";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/bookings", label: "Bookings", icon: ListChecks },
  { href: "/admin/prices", label: "Prices", icon: IndianRupee },
  { href: "/admin/blocks", label: "Blocked dates", icon: CalendarRange },
  { href: "/admin/reviews", label: "Reviews", icon: Star },
];

export function AdminNav({ demo }: { demo: boolean }) {
  const path = usePathname();
  // Admin pages load on the server, so the highlight moves the moment a link is tapped rather than when the
  // page arrives; it's dropped once the address changes.
  const [tapped, setTapped] = useState<{ href: string; from: string } | null>(null);
  if (tapped && tapped.from !== path) setTapped(null);
  const isActive = (l: (typeof LINKS)[number]) => (tapped ? tapped.href === l.href : l.exact ? path === l.href : path.startsWith(l.href));
  return (
    <aside className="border-b border-alabaster/10 bg-obsidian-2 lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:border-b-0 lg:border-r">
      <div className="flex items-center justify-between px-5 py-5 lg:block lg:px-6 lg:py-8">
        <Link href="/admin" data-no-transition>
          <span className="block font-serif text-lg font-light uppercase tracking-[0.28em]">Urban Nova</span>
          <span className="eyebrow mt-1 block !text-[0.58rem]">Reservations desk</span>
        </Link>
        {demo && <span className="border border-champagne/50 px-2 py-1 text-[0.58rem] uppercase tracking-[0.2em] text-champagne lg:mt-5 lg:inline-block">Demo data</span>}
      </div>
      <nav aria-label="Admin" className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col lg:px-3 lg:pb-0">
        {LINKS.map((l) => {
          const active = isActive(l);
          return (
            <Link
              key={l.href}
              href={l.href}
              data-no-transition
              onClick={(e) => {
                // Only a plain click navigates here; a new-tab click leaves this page where it is.
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0 || active) return;
                setTapped({ href: l.href, from: path });
              }}
              aria-current={(l.exact ? path === l.href : path.startsWith(l.href)) ? "page" : undefined}
              className={cn(
                "relative flex shrink-0 items-center gap-3 px-3 py-2.5 text-sm transition-colors duration-300",
                active ? "text-alabaster" : "text-stone hover:text-alabaster"
              )}
            >
              {active && <motion.span layoutId="admin-nav-pill" aria-hidden className="absolute inset-0 border-l border-champagne bg-alabaster/[0.06] max-lg:border-b max-lg:border-l-0" transition={pillSpring} />}
              <l.icon className={cn("relative size-4 transition-colors duration-300", active ? "text-champagne" : "text-ash")} strokeWidth={1.5} />
              <span className="relative">{l.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="hidden space-y-1 border-t border-alabaster/10 p-3 lg:block">
        <a href="/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 px-3 py-2.5 text-sm text-stone hover:text-alabaster">
          <ExternalLink className="size-4 text-ash" strokeWidth={1.5} /> View website
        </a>
        <form action={logout}>
          <button type="submit" className="flex w-full items-center gap-3 px-3 py-2.5 text-sm text-stone hover:text-alabaster">
            <LogOut className="size-4 text-ash" strokeWidth={1.5} /> Sign out
          </button>
        </form>
      </div>
    </aside>
  );
}
