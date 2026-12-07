// Site-wide photos (place photos live with the places).
// Only Kyle's own photos (no credit needed) or free-license images (Commons, Pexels, Unsplash) with credit.
// Files go in /public/photos.
import type { Lang } from "./i18n";
import type { PhotoCredit } from "./places";

export type SitePhoto = { src: string; alt: Record<Lang, string>; credit?: PhotoCredit };

/** Home hero background, shown as a slideshow in this order. Wide shots, at least 1920px. One photo = no slideshow.
 *  The hero corner previews the next slide, so there is no separate corner photo. */
export const heroSlides: SitePhoto[] = [
  {
    // Pexels License: free to use, credit not required (we credit anyway)
    src: "/photos/hero-tagaytay-ridge.jpg",
    alt: {
      fil: "Paliko-likong kalsada sa Tagaytay ridge, tanaw ang Taal Lake",
      en: "Winding road on the Tagaytay ridge above Taal Lake",
    },
    credit: {
      author: "Harvey Tan Villarino",
      license: "Pexels",
      url: "https://www.pexels.com/photo/an-aerial-shot-of-a-road-on-a-mountain-6493861/",
    },
  },
  {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6a/At_the_Lakeshore_going_to_Taal_Volcano.jpg/1920px-At_the_Lakeshore_going_to_Taal_Volcano.jpg",
    alt: {
      fil: "Bulkang Taal sa dapithapon, tanaw mula sa bangka",
      en: "Taal Volcano at dusk, seen from a bangka",
    },
    credit: {
      author: "Emmigren",
      license: "CC BY-SA 4.0, Wikimedia Commons",
      url: "https://commons.wikimedia.org/wiki/File:At_the_Lakeshore_going_to_Taal_Volcano.jpg",
    },
  },
];

/** Credits for every home photo, for the footer. */
export const homePhotoCredits: PhotoCredit[] = heroSlides.flatMap((p) => (p.credit ? [p.credit] : []));
