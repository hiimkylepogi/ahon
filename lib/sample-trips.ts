import type { RidgeTone } from "@/components/ridge-art";

// Ready-made trips for the home page. Stops will link to real places once lib/places.ts is filled.
export type SampleTrip = {
  id: string;
  title: string;
  stops: number;
  hours: number;
  tag: string;
  photo?: string;
  tone: RidgeTone;
};

export const sampleTrips: SampleTrip[] = [
  { id: "coffee-crawl", title: "Coffee crawl sa ridge", stops: 4, hours: 6, tag: "Barkada", tone: "mist" },
  { id: "family-day", title: "Family day, walang hassle", stops: 5, hours: 8, tag: "Kid-friendly", tone: "lake" },
  { id: "sunrise-date", title: "Sunrise date", stops: 3, hours: 5, tag: "Couples", tone: "dawn" },
  { id: "budget-trip", title: "Tipid pero sulit", stops: 4, hours: 7, tag: "Budget", tone: "pine" },
];
