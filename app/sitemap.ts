import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";
import { STUDIOS } from "@/lib/studios";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE.url, changeFrequency: "weekly", priority: 1 },
    ...STUDIOS.map((s) => ({ url: `${SITE.url}/studios/${s.slug}`, changeFrequency: "weekly" as const, priority: 0.8 })),
    { url: `${SITE.url}/contact`, changeFrequency: "yearly", priority: 0.4 },
    ...["terms", "privacy", "cancellation"].map((p) => ({ url: `${SITE.url}/legal/${p}`, changeFrequency: "yearly" as const, priority: 0.2 })),
  ];
}
