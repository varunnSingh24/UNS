import { Suspense } from "react";
import { ConciergeChat } from "@/components/layout/ConciergeChat";
import { Footer } from "@/components/layout/Footer";
import { Nav } from "@/components/layout/Nav";
import { Wordmark } from "@/components/layout/Wordmark";

// Nav and the chat button read the current URL. Pages whose URL can't be known ahead of time
// (like a guest's private review link) need that read inside Suspense; this shell keeps the logo visible.
function NavShell() {
  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="container-luxe flex h-[76px] items-center">
        <Wordmark />
      </div>
    </header>
  );
}

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Suspense fallback={<NavShell />}>
        <Nav />
      </Suspense>
      <main id="main">{children}</main>
      <Footer />
      <Suspense fallback={null}>
        <ConciergeChat />
      </Suspense>
    </>
  );
}
