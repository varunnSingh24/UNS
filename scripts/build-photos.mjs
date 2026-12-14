// Turns the master photographs in photos/<place>/<name>.jpg into web sizes.
//
// To replace or add a photo: drop the original into photos/ under the same name
// (bigger is better, ideally 2000px or wider) and run: npm run photos
//
// Writes public/photos/** (WebP at several widths, plus a JPEG for emails and link previews)
// and lib/photos.json (native size, available widths, blur-up placeholder). Metadata such as GPS is dropped.
import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = fileURLToPath(new URL("..", import.meta.url));
const IN = join(root, "photos");
const OUT = join(root, "public", "photos");
const STEPS = [640, 1080];
const MAX = 2560;
const SMALL = 720; // Below this, enlarge 2x with a careful filter so browsers don't have to.

const files = (await readdir(IN, { recursive: true })).filter((f) => /\.(jpe?g|png|webp|avif)$/i.test(f)).sort();
await rm(OUT, { recursive: true, force: true });

const manifest = {};
for (const file of files) {
  const key = relative(IN, join(IN, file)).split(sep).join("/").replace(/\.\w+$/, "");
  const base = join(OUT, key);
  await mkdir(dirname(base), { recursive: true });

  const { data, info } = await sharp(join(IN, file)).rotate().toBuffer({ resolveWithObject: true });
  const small = info.width < SMALL;
  const full = small ? info.width * 2 : Math.min(info.width, MAX);
  const at = (width) => {
    const img = sharp(data).resize({ width, kernel: "lanczos3" });
    return small && width > info.width ? img.sharpen({ sigma: 0.8, m1: 0.4, m2: 1.2 }) : img;
  };

  const widths = [...STEPS.filter((w) => w < full), full];
  for (const w of widths) await at(w).webp({ quality: 80 }).toFile(w === full ? `${base}.webp` : `${base}-${w}.webp`);
  await sharp(data).resize(1200, 630, { fit: "cover" }).jpeg({ quality: 76, mozjpeg: true }).toFile(`${base}-share.jpg`);

  const blur = await sharp(data).resize(12).webp({ quality: 40 }).toBuffer();
  manifest[`/photos/${key}.webp`] = { w: info.width, h: info.height, widths, blur: `data:image/webp;base64,${blur.toString("base64")}` };
}

await writeFile(join(root, "lib", "photos.json"), JSON.stringify(manifest, null, 1) + "\n");
console.log(`Built ${files.length} photos.`);
