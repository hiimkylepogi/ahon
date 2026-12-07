// Place data for Ahon. Mirrors the columns in docs/places.md.
// Busy hours are the core of the timing helper, so fill them in carefully.
import { samplePlaces } from "./places.sample";

export type PlaceType = "cafe" | "viewpoint" | "food" | "attraction" | "pasalubong";
export type PriceRange = "$" | "$$" | "$$$";

/** A time window in 24h "HH:MM" format, e.g. { from: "11:00", to: "13:00" }. */
export type TimeWindow = { from: string; to: string };

export type Place = {
  id: string; // kebab-case slug, e.g. "mahogany-market"
  name: string;
  type: PlaceType;
  area: string; // e.g. "Mahogany", "Crosswing", "Picnic Grove"
  coords: { lat: number; lng: number };
  hours: TimeWindow; // opening hours (same every day for v1)
  price: PriceRange;
  busy: { weekday: TimeWindow[]; weekend: TimeWindow[] };
  /** Typical time spent there, in minutes. */
  stayMinutes: number;
  parking: boolean;
  kidFriendly: boolean;
  photo?: string; // path under /public/places, own or free-license photos only
  notes?: string;
  /** Placeholder entry: details are guesses and must be checked before launch. */
  sample?: boolean;
};

export type Chokepoint = {
  name: string; // road or spot, e.g. "Sta. Rosa–Tagaytay Road"
  direction: "going up" | "going down" | "both";
  bad: { days: "weekday" | "weekend" | "sunday" | "daily"; window: TimeWindow }[];
  tip?: string;
};

export const PLACE_TYPES: { id: PlaceType; label: string }[] = [
  { id: "cafe", label: "Cafes" },
  { id: "viewpoint", label: "Viewpoints" },
  { id: "food", label: "Kainan" },
  { id: "attraction", label: "Pasyalan" },
  { id: "pasalubong", label: "Pasalubong" },
];

export const typeLabel = (t: PlaceType) => PLACE_TYPES.find((p) => p.id === t)!.label;

// TODO: replace with the real list from docs/places.md.
export const places: Place[] = samplePlaces;

export const chokepoints: Chokepoint[] = [];
