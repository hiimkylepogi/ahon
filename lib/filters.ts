import { PLACE_TYPES, type Place, type PlaceType, type PriceRange } from "./places";

// Explore filters, kept in the URL (?type=cafe,food&price=1,2&parking=1&kids=1) so a view can be shared.
export type Filters = { types: PlaceType[]; prices: PriceRange[]; parking: boolean; kids: boolean };

export const PRICES: PriceRange[] = ["$", "$$", "$$$"];
export const pesos = (p: PriceRange) => "₱".repeat(p.length);

export const emptyFilters: Filters = { types: [], prices: [], parking: false, kids: false };

type Params = Record<string, string | string[] | undefined>;
const list = (v: string | string[] | undefined) => (Array.isArray(v) ? v.join(",") : (v ?? "")).split(",").filter(Boolean);

export function parseFilters(params: Params): Filters {
  const typeIds = PLACE_TYPES.map((t) => t.id as string);
  return {
    types: list(params.type).filter((t): t is PlaceType => typeIds.includes(t)),
    prices: list(params.price)
      .map((n) => PRICES[Number(n) - 1])
      .filter(Boolean),
    parking: params.parking === "1",
    kids: params.kids === "1",
  };
}

export function filtersToQuery(f: Filters): string {
  const q = new URLSearchParams();
  if (f.types.length) q.set("type", f.types.join(","));
  if (f.prices.length) q.set("price", f.prices.map((p) => p.length).join(","));
  if (f.parking) q.set("parking", "1");
  if (f.kids) q.set("kids", "1");
  // keep commas readable in the address bar
  return q.toString().replaceAll("%2C", ",");
}

export const hasFilters = (f: Filters) => f.types.length > 0 || f.prices.length > 0 || f.parking || f.kids;

export function applyFilters(places: Place[], f: Filters): Place[] {
  return places.filter(
    (p) =>
      (!f.types.length || f.types.includes(p.type)) &&
      (!f.prices.length || f.prices.includes(p.price)) &&
      (!f.parking || p.parking) &&
      (!f.kids || p.kidFriendly),
  );
}
