import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import { Providers } from "@/components/layout/Providers";
import { shareImage } from "@/lib/photos";
import { SITE } from "@/lib/site";
import { HERO_IMAGE } from "@/lib/studios";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "Urban Nova Stays · Architectural Living, Curated for Pune",
    template: "%s · Urban Nova Stays",
  },
  description:
    "Nine design-led studio residences across Lodha Belmondo and Vishal Nagar, Pune. Book direct for the best rate, instant confirmation and a concierge on WhatsApp.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Urban Nova Stays",
    locale: "en_IN",
    images: [{ url: shareImage(HERO_IMAGE.src), width: 1200, height: 630 }],
  },
};

export const viewport: Viewport = {
  themeColor: "#0B0B0C",
  colorScheme: "dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" className={`${cormorant.variable} ${jakarta.variable}`} suppressHydrationWarning>
      <head>
        {/* Before first paint: skip the opening sequence on repeat visits and for reduced motion. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(sessionStorage.getItem("uns:intro")||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.dataset.intro="seen"}catch(e){}try{var h=location.hash;if(h.length>1){window.__unsHash=h;history.replaceState(history.state,"",location.pathname+location.search)}}catch(e){}`,
          }}
        />
        {/* Without JavaScript the reveal animations never run, so show everything as designed-final. */}
        <noscript>
          <style>{`[style*="opacity: 0"],[style*="opacity:0"]{opacity:1!important}[style*="translateY"],[style*="translate("],[style*="clip-path"]{transform:none!important;clip-path:none!important}.bar-enter{opacity:1!important;transform:none!important}[data-intro-overlay]{display:none!important}`}</style>
        </noscript>
      </head>
      <body className="grain min-h-dvh overflow-x-clip">
        <Providers>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-champagne focus:px-4 focus:py-2 focus:text-obsidian"
          >
            Skip to content
          </a>
          {children}
        </Providers>
      </body>
    </html>
  );
}
