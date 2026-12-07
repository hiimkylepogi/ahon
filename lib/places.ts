// Place data for Ahon: OpenStreetMap as the base (data/osm/tagaytay.json, from `npm run data:osm`),
// with local knowledge from lib/places.local.ts on top. Fields OSM doesn't have stay undefined
// ("hindi pa alam") rather than guessed.
import osm from "@/data/osm/tagaytay.json";
import commons from "@/data/photos/commons.json";
import { localInfo } from "./places.local";

export type PlaceType = "cafe" | "viewpoint" | "food" | "attraction" | "church" | "pasalubong";
export type PriceRange = "$" | "$$" | "$$$";

/** Who took a photo and under which license; shown on the photo, as free licenses require. */
export type PhotoCredit = { author: string; license: string; url: string };

/** A time window in 24h "HH:MM" format, e.g. { from: "11:00", to: "13:00" }. "24:00" = midnight. */
export type TimeWindow = { from: string; to: string };

export type Place = {
  id: string; // stable slug from the name, e.g. "mahogany-market"
  name: string;
  type: PlaceType;
  coords: { lat: number; lng: number };
  /** Typical time spent there, in minutes (a default per type until set locally). */
  stayMinutes: number;
  busy: { weekday: TimeWindow[]; weekend: TimeWindow[] }; // empty = no data yet
  area?: string; // street or barangay
  hours?: TimeWindow; // opening hours (same every day for v1)
  price?: PriceRange;
  parking?: boolean;
  kidFriendly?: boolean;
  cuisine?: string;
  chain?: string; // brand name for chains (Starbucks, Jollibee…)
  website?: string;
  photo?: string; // Commons thumbnail (npm run data:photos) or a path under /public/places; own or free-license only
  photoCredit?: PhotoCredit; // required for Commons photos; leave out for Kyle's own
  notes?: string;
  osmId?: string; // e.g. "node/123", for the OSM credit link
};

export type Chokepoint = {
  name: string; // road or spot, e.g. "Sta. Rosa–Tagaytay Road"
  direction: "going up" | "going down" | "both";
  bad: { days: "weekday" | "weekend" | "sunday" | "daily"; window: TimeWindow }[];
  tip?: string;
};

/** In display order. Labels per language: `types` in lib/i18n.ts. */
export const PLACE_TYPES: PlaceType[] = ["cafe", "viewpoint", "food", "attraction", "church", "pasalubong"];

const DEFAULT_STAY: Record<PlaceType, number> = { cafe: 60, food: 75, viewpoint: 30, attraction: 90, church: 30, pasalubong: 20 };
const PLACE_CATEGORIES: string[] = PLACE_TYPES;

/**
 * First time range in an OSM opening_hours value, good enough for v1's one-window-per-day model.
 * "Mo-Su 07:30-20:30" -> 07:30–20:30, "24/7" -> all day, "10AM-10PM" works too. Past midnight caps at 24:00.
 */
export function parseOsmHours(raw?: string): TimeWindow | undefined {
  if (!raw) return undefined;
  if (raw.trim() === "24/7") return { from: "00:00", to: "24:00" };
  const m = raw.match(/(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?\s*-\s*(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?/i);
  if (!m) return undefined;
  const toHHMM = (h: string, min = "00", ap?: string) => {
    let hour = Number(h) % (ap ? 12 : 25);
    if (ap?.toUpperCase() === "PM") hour += 12;
    return `${String(hour).padStart(2, "0")}:${min}`;
  };
  const from = toHHMM(m[1], m[2], m[3]);
  let to = toHHMM(m[4], m[5], m[6]);
  if (to <= from) to = "24:00"; // closes after midnight
  return { from, to };
}

type CommonsPhoto = { src: string; page: string; author: string; license: string };
const commonsPhotos: Record<string, CommonsPhoto | undefined> = commons.photos;

type OsmRow = (typeof osm.places)[number] & Partial<Record<"hours" | "cuisine" | "brand" | "website" | "street", string>>;

function fromOsm(row: OsmRow): Place | null {
  const { hidden, ...overrides } = localInfo[row.id] ?? {};
  if (hidden) return null;
  const type = overrides.type ?? (PLACE_CATEGORIES.includes(row.category) ? (row.category as PlaceType) : null);
  if (!type) return null; // hotels and ATMs, unless promoted in places.local.ts
  const ph = commonsPhotos[row.id];
  return {
    id: row.id,
    name: row.name,
    type,
    coords: { lat: row.lat, lng: row.lng },
    stayMinutes: DEFAULT_STAY[type],
    busy: { weekday: [], weekend: [] },
    area: row.street,
    hours: parseOsmHours(row.hours),
    cuisine: row.cuisine,
    chain: row.brand,
    website: row.website,
    osmId: row.osmId,
    ...(ph && { photo: ph.src, photoCredit: { author: ph.author, license: ph.license, url: ph.page } }),
    ...overrides,
  };
}

export const places: Place[] = (osm.places as OsmRow[])
  .map(fromOsm)
  .filter((p): p is Place => p !== null)
  .sort((a, b) => a.name.localeCompare(b.name));

/** Places with local knowledge (busy hours) come first: they're the ones the timing helper can use. */
export const hasBusyData = (p: Place) => p.busy.weekday.length > 0 || p.busy.weekend.length > 0;

export const OSM_FETCHED = osm.fetched;

export const chokepoints: Chokepoint[] = [];
