"use client";

import { Toaster } from "sonner";
import { IntroProvider } from "./IntroContext";
import { SearchProvider } from "./SearchContext";
import { SmoothScroll } from "./SmoothScroll";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SmoothScroll>
      <IntroProvider>
      <SearchProvider>
        {children}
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
      </IntroProvider>
    </SmoothScroll>
  );
}
