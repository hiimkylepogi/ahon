// Site-wide photos (place photos live with the places). Leave one undefined to show the placeholder ridge art.
// Only Kyle's own photos or free-license images (Commons, Pexels, Unsplash) with credit. Files go in /public/photos.
import type { PhotoCredit } from "./places";

export type SitePhoto = { src: string; credit?: PhotoCredit };

export const photos: Record<"hero" | "heroInset", SitePhoto | undefined> = {
  // Wide view of Taal from the ridge, at least 1920px wide. Pexels License: free to use, credit not required (we credit anyway).
  hero: {
    src: "/photos/hero-tagaytay-ridge.jpg",
    credit: {
      author: "Harvey Tan Villarino",
      license: "Pexels",
      url: "https://www.pexels.com/photo/an-aerial-shot-of-a-road-on-a-mountain-6493861/",
    },
  },
  // Small card in the hero's corner
  heroInset: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6a/At_the_Lakeshore_going_to_Taal_Volcano.jpg/960px-At_the_Lakeshore_going_to_Taal_Volcano.jpg",
    credit: {
      author: "Emmigren",
      license: "CC BY-SA 4.0, Wikimedia Commons",
      url: "https://commons.wikimedia.org/wiki/File:At_the_Lakeshore_going_to_Taal_Volcano.jpg",
    },
  },
};
