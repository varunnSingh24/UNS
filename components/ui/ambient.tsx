import { photoBlur } from "@/lib/photos";
import { cn } from "@/lib/utils";

/**
 * The photograph's own light, spilled softly onto the dark around it, so a clean photo and the text beside
 * it read as one scene. Painted from the tiny blur-up placeholder, so it adds nothing to download.
 */
export function Ambient({ src, className }: { src: string; className?: string }) {
  const blur = photoBlur(src);
  if (!blur) return null;
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      <div className="absolute -inset-[12%] bg-cover bg-center opacity-45 blur-3xl saturate-150" style={{ backgroundImage: `url("${blur}")` }} />
      <div className="absolute inset-0 bg-gradient-to-b from-obsidian/55 via-obsidian/35 to-obsidian" />
    </div>
  );
}
