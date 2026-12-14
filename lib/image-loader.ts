"use client";

import photos from "./photos.json";

type LoaderArgs = { src: string; width: number; quality?: number };

const WIDTHS = photos as Record<string, { widths: number[] }>;

/** Serves the smallest pre-built size (see scripts/build-photos.mjs) that covers the requested width. */
export default function imageLoader({ src, width }: LoaderArgs) {
  const widths = WIDTHS[src]?.widths;
  if (!widths) return src;
  const full = widths[widths.length - 1];
  const pick = widths.find((w) => w >= width) ?? full;
  return pick === full ? src : src.replace(/\.webp$/, `-${pick}.webp`);
}
