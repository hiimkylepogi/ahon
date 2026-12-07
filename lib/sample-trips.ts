import type { RidgeTone } from "@/components/ridge-art";
import type { PhotoCredit } from "./places";

// Ready-made trips for the home page; /plan?trip=<id> opens one in the planner.
// Titles and tags per language: `trips` in lib/i18n.ts.
// Stops are place ids from docs/places-candidates.md. Check them when busy hours are added.
export type SampleTrip = {
  id: string;
  stops: string[]; // place ids, in order
  hours: number;
  photo?: string; // leave out to use the first stop that has a photo
  photoCredit?: PhotoCredit;
  tone: RidgeTone;
};

export const sampleTrips: SampleTrip[] = [
  {
    id: "coffee-crawl",
    stops: ["cafe-breton", "16th-cent-koffie", "kapihan-ni-gunyong", "bag-of-beans-7797"],
    hours: 6,
    tone: "mist",
  },
  {
    id: "family-day",
    stops: ["picnic-grove", "mahogany-market", "sky-ranch", "zoori"],
    hours: 8,
    tone: "lake",
  },
  {
    id: "sunrise-date",
    stops: ["people-s-park-in-the-sky", "museum-of-orlina-artist-on-glass", "puzzle-mansion-museum-bread-and-breakfast"],
    hours: 5,
    tone: "dawn",
  },
  {
    id: "budget-trip",
    stops: ["japanese-friendship-garden", "picnic-grove", "mahogany-market", "people-s-park-in-the-sky"],
    hours: 7,
    tone: "pine",
  },
  {
    id: "visita-iglesia",
    stops: [
      "our-lady-of-lourdes-church-tagaytay",
      "adoration-convent-of-divine-mercy-pink-sisters",
      "santuario-di-padre-pio-capuchins",
      "st-anne-s-shrine",
    ],
    hours: 3,
    tone: "mist",
  },
];
