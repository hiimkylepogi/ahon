import Image from "next/image";
import { RidgeArt, type RidgeTone } from "./ridge-art";

/** Shows a photo when we have one, otherwise the placeholder ridge art. */
export function Photo({
  src,
  alt,
  tone,
  sizes,
  priority,
  className = "",
}: {
  src?: string;
  alt: string;
  tone?: RidgeTone;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <div className={`relative overflow-hidden ${className}`}>
      {src ? (
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
      ) : (
        <RidgeArt tone={tone} className="absolute inset-0 h-full w-full" />
      )}
    </div>
  );
}
