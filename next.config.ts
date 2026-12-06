import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Unsplash (imgix) resizes at the edge, so we hand sizing to it directly
    // instead of double-optimising through the Next.js image server.
    loader: "custom",
    loaderFile: "./lib/image-loader.ts",
    qualities: [60, 72, 75, 78, 82],
    // Cap at 2560px: a 3840px hero is wasted bytes on the LCP path.
    deviceSizes: [640, 828, 1080, 1440, 1920, 2560],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
