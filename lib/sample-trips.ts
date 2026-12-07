import type { RidgeTone } from "@/components/ridge-art";

// Ready-made trips for the home page; /plan?trip=<id> opens one in the planner.
// Stops use sample place ids for now. TODO: coffee-crawl needs real cafes once docs/places.md is filled.
export type SampleTrip = {
  id: string;
  title: string;
  stops: string[]; // place ids, in order
  hours: number;
  tag: string;
  photo?: string;
  tone: RidgeTone;
};

export const sampleTrips: SampleTrip[] = [
  {
    id: "coffee-crawl",
    title: "Coffee crawl sa ridge",
    stops: ["museo-orlina", "peoples-park-in-the-sky", "mahogany-market"],
    hours: 6,
    tag: "Barkada",
    tone: "mist",
  },
  {
    id: "family-day",
    title: "Family day, walang hassle",
    stops: ["picnic-grove", "mahogany-market", "sky-ranch", "lourdes-parish"],
    hours: 8,
    tag: "Kid-friendly",
    tone: "lake",
  },
  {
    id: "sunrise-date",
    title: "Sunrise date",
    stops: ["peoples-park-in-the-sky", "museo-orlina", "puzzle-mansion"],
    hours: 5,
    tag: "Couples",
    tone: "dawn",
  },
  {
    id: "budget-trip",
    title: "Tipid pero sulit",
    stops: ["lourdes-parish", "picnic-grove", "mahogany-market", "peoples-park-in-the-sky"],
    hours: 7,
    tag: "Budget",
    tone: "pine",
  },
];
