"use client";

import { Mail } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useIntro } from "./IntroContext";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { SITE, whatsappLink } from "@/lib/site";
import { getStudio } from "@/lib/studios";
import { cn } from "@/lib/utils";

const noSubscription = () => () => {};

/**
 * A floating "talk to a person" button on every public page. It opens WhatsApp with a message that already
 * says which page the guest was on, so the first reply can be specific. (Falls back to email until a real
 * WhatsApp number is configured.)
 */
export function ConciergeChat() {
  const pathname = usePathname();
  const { introDone } = useIntro();

  const slug = pathname.match(/^\/(?:studios|book)\/([\w-]+)/)?.[1];
  const studio = slug ? getStudio(slug) : undefined;
  const message = studio
    ? `Hello, I'm looking at ${studio.name} and have a question.`
    : "Hello Urban Nova, I'd like some help choosing a studio.";

  // On phones the homepage search bar sits where this button would: wait until it has scrolled away.
  const [pastHero, setPastHero] = useState(false);
  useEffect(() => {
    const check = () => setPastHero(window.scrollY > window.innerHeight * 0.7);
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, [pathname]);

  // Browser only. When Vercel regenerates the homepage, the server sees a different path from the browser's "/",
  // so rendering this there caused a hydration mismatch. It fades in late anyway, so nothing is lost.
  const inBrowser = useSyncExternalStore(noSubscription, () => true, () => false);

  // On the homepage, wait for the opening sequence; elsewhere show straight away. Never on the booking page,
  // where it would sit over the form (the booking summary has its own concierge link).
  const ready = inBrowser && !pathname.startsWith("/book/") && (introDone || pathname !== "/");

  return (
    <AnimatePresence>
      {ready && (
        <motion.a
          href={whatsappLink(message)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={SITE.whatsappReady ? "Chat with the concierge on WhatsApp" : "Email the concierge"}
          className={cn(
            "concierge-chat group fixed bottom-5 right-4 z-[45] flex h-14 items-center gap-3 border border-champagne/50 bg-obsidian/90 pl-4 pr-4 text-alabaster shadow-2xl backdrop-blur-xl transition-colors hover:border-champagne hover:bg-obsidian sm:right-6 md:bottom-6 md:right-2 md:h-11 md:gap-0 md:px-1.5",
            pathname === "/" && !pastHero && "max-md:invisible"
          )}
          initial={{ opacity: 0, y: 20, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 2.2 }}
        >
          <span className="relative grid size-8 place-items-center text-champagne">
            <span className="absolute inset-0 animate-ping rounded-full bg-champagne/20 [animation-duration:3s]" aria-hidden />
            {SITE.whatsappReady ? <WhatsAppIcon className="relative size-5" /> : <Mail className="relative size-5" strokeWidth={1.5} />}
          </span>
          {/* Slim on desktop so it never covers a booking button; the label slides out on hover or focus. */}
          <span className="hidden max-w-0 overflow-hidden whitespace-nowrap text-[0.68rem] font-medium uppercase tracking-[0.2em] transition-[max-width,padding] duration-500 ease-luxe group-hover:max-w-[16rem] group-hover:px-3 group-focus-visible:max-w-[16rem] group-focus-visible:px-3 md:inline-block">{SITE.whatsappReady ? "Talk to a real person" : "Email a real person"}</span>
        </motion.a>
      )}
    </AnimatePresence>
  );
}
