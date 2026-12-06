// Fetches a tiny version of every Unsplash photo referenced in lib/studios.ts
// and writes metadata-free base64 blur-up placeholders to lib/blur-data.json.
// Run with: npm run blur
import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const source = await readFile(new URL("../lib/studios.ts", import.meta.url), "utf8");
const ids = [...new Set([...source.matchAll(/u\("([\w-]+)"\)/g)].map((m) => m[1]))];
const out = {};

await Promise.all(
  ids.map(async (id) => {
    for (let attempt = 1; attempt <= 4; attempt++) {
      try {
        const res = await fetch(`https://images.unsplash.com/photo-${id}?w=48&q=60&fm=jpg&v=${attempt}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const tiny = await sharp(Buffer.from(await res.arrayBuffer())).resize(12).webp({ quality: 40 }).toBuffer();
        out[`https://images.unsplash.com/photo-${id}`] = `data:image/webp;base64,${tiny.toString("base64")}`;
        return;
      } catch (err) {
        if (attempt === 4) console.warn(`Skipped photo-${id}: ${err.message}`);
      }
    }
  })
);

const sorted = Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b)));
await writeFile(new URL("../lib/blur-data.json", import.meta.url), JSON.stringify(sorted, null, 1) + "\n");
console.log(`Wrote ${Object.keys(out).length} of ${ids.length} blur placeholders.`);
