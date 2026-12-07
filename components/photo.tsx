import Image from "next/image";
import type { PhotoCredit } from "@/lib/places";
import { RidgeArt, type RidgeTone } from "./ridge-art";

/** Shows a photo when we have one, otherwise the placeholder ridge art.
 *  Free-license photos carry a credit (author · license), linked to the photo's page. */
export function Photo({
  src,
  alt,
  tone,
  sizes,
  priority,
  credit,
  creditAsText,
  className = "",
}: {
  src?: string;
  alt: string;
  tone?: RidgeTone;
  sizes: string;
  priority?: boolean;
  credit?: PhotoCredit;
  creditAsText?: boolean; // when the photo sits inside a link, where another link isn't allowed
  className?: string;
}) {
  // Commons photos are already sized thumbnails, loaded straight from Wikimedia.
  const remote = src?.startsWith("http");
  return (
    <div className={`relative overflow-hidden ${className}`}>
      {src ? (
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} unoptimized={remote} className="object-cover" />
      ) : (
        <RidgeArt tone={tone} className="absolute inset-0 h-full w-full" />
      )}
      {src && credit && <Credit credit={credit} asText={creditAsText} />}
    </div>
  );
}

function Credit({ credit, asText }: { credit: PhotoCredit; asText?: boolean }) {
  const text = `${credit.author} · ${credit.license}`;
  const className =
    "absolute right-2 bottom-2 max-w-[85%] truncate rounded-full bg-ink/55 px-2 py-0.5 text-[10px] leading-4 text-white/90 backdrop-blur";
  return asText ? (
    <span className={className} title={text}>
      {text}
    </span>
  ) : (
    <a href={credit.url} target="_blank" rel="noopener noreferrer" title={`${text} (Wikimedia Commons)`} className={`${className} hover:bg-ink/75 hover:text-white`}>
      {text}
    </a>
  );
}
