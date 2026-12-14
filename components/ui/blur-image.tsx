import Image, { type ImageProps } from "next/image";
import { photoBlur, photoFocus } from "@/lib/photos";

type BlurImageProps = Omit<ImageProps, "src" | "alt" | "placeholder" | "blurDataURL"> & { src: string; alt: string };

/** next/image with a pre-generated blur-up placeholder for every catalogue photo. */
export function BlurImage({ src, alt, style, ...props }: BlurImageProps) {
  const blur = photoBlur(src);
  return <Image src={src} alt={alt} placeholder={blur ? "blur" : "empty"} blurDataURL={blur} style={{ objectPosition: photoFocus(src), ...style }} {...props} />;
}
