"use client";

import { Suspense } from "react";
import { Toaster } from "sonner";
import { CursorFollower } from "@/components/motion/CursorFollower";
import { RouteTransition } from "@/components/motion/RouteTransition";
import { AvailabilityProvider } from "./AvailabilityContext";
import { HashRestore } from "./HashRestore";
import { IntroProvider } from "./IntroContext";
import { SearchProvider } from "./SearchContext";
import { SmoothScroll } from "./SmoothScroll";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SmoothScroll>
      <IntroProvider>
      <AvailabilityProvider>
      <SearchProvider>
        {children}
        <HashRestore />
        <Suspense fallback={null}>
          <RouteTransition />
        </Suspense>
        <CursorFollower />
        <Toaster
          position="bottom-right"
          theme="dark"
          toastOptions={{
            classNames: {
              toast: "!bg-obsidian-2 !border !border-alabaster/10 !rounded-none !font-sans !text-alabaster",
              description: "!text-stone",
              icon: "!text-champagne",
            },
          }}
        />
      </SearchProvider>
      </AvailabilityProvider>
      </IntroProvider>
    </SmoothScroll>
  );
}
