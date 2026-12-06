import Image, { type ImageProps } from "next/image";
import blurData from "@/lib/blur-data.json";

const BLUR = blurData as Record<string, string>;

type BlurImageProps = Omit<ImageProps, "src" | "alt" | "placeholder" | "blurDataURL"> & { src: string; alt: string };

/** next/image with a pre-generated blur-up placeholder for every catalogue photo. */
export function BlurImage({ src, alt, ...props }: BlurImageProps) {
  const blur = BLUR[src];
  return <Image src={src} alt={alt} placeholder={blur ? "blur" : "empty"} blurDataURL={blur} {...props} />;
}
