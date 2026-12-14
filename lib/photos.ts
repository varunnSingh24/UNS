import photos from "./photos.json";
import { SITE } from "./site";

type Photo = { w: number; h: number; widths: number[]; blur: string };
const PHOTOS = photos as Record<string, Photo>;

/** Where to centre a photo when a narrow frame crops it (CSS object-position). Everything else centres. */
const FOCUS: Record<string, string> = {
  "fairway/living": "78% 50%",
  "fairway/bedroom": "38% 50%",
  "pavilion/living": "62% 50%",
  "horizon/living": "18% 50%",
  "horizon/bedroom": "30% 50%",
  "meridian/living": "88% 50%",
  "linden/living": "12% 50%",
  "ardent/living": "92% 50%",
  "graphite/living": "12% 50%",
  "belmondo/clubhouse": "42% 50%",
};
export const photoFocus = (src: string) => FOCUS[src.replace(/^\/photos\/|\.webp$/g, "")];

export const photoBlur = (src: string) => PHOTOS[src]?.blur;
export const isPortrait = (src: string) => (PHOTOS[src] ? PHOTOS[src].h > PHOTOS[src].w : false);
export const photoAspect = (src: string) => (PHOTOS[src] ? PHOTOS[src].w / PHOTOS[src].h : 4 / 3);

/** Photos too small to fill a screen are shown framed instead of full-bleed. Larger originals switch this off by themselves. */
export const isSmallPhoto = (src: string) => (PHOTOS[src]?.w ?? 0) < 900;

/** Absolute 1200x630 JPEG for emails, link previews and search engines. */
export const shareImage = (src: string) => `${SITE.url}${src.replace(/\.webp$/, "-share.jpg")}`;
export const absolutePhoto = (src: string) => `${SITE.url}${src}`;
