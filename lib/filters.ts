import { PLACE_TYPES, type Place, type PlaceType, type PriceRange } from "./places";

// Explore filters, kept in the URL (?q=bulalo&type=cafe,food&price=1,2&parking=1&kids=1&local=1)
// so a view can be shared. Price, parking and kid-friendly only match places where that's known.
export type Filters = {
  q: string;
  types: PlaceType[];
  prices: PriceRange[];
  parking: boolean;
  kids: boolean;
  noChains: boolean;
};

export const PRICES: PriceRange[] = ["$", "$$", "$$$"];
export const pesos = (p: PriceRange) => "₱".repeat(p.length);

export const emptyFilters: Filters = { q: "", types: [], prices: [], parking: false, kids: false, noChains: false };

type Params = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const list = (v: string | string[] | undefined) => (Array.isArray(v) ? v.join(",") : (v ?? "")).split(",").filter(Boolean);

export function parseFilters(params: Params): Filters {
  const typeIds: string[] = PLACE_TYPES;
  return {
    q: first(params.q).slice(0, 60),
    types: list(params.type).filter((t): t is PlaceType => typeIds.includes(t)),
    prices: list(params.price)
      .map((n) => PRICES[Number(n) - 1])
      .filter(Boolean),
    parking: params.parking === "1",
    kids: params.kids === "1",
    noChains: params.local === "1",
  };
}

export function filtersToQuery(f: Filters): string {
  const q = new URLSearchParams();
  if (f.q.trim()) q.set("q", f.q.trim());
  if (f.types.length) q.set("type", f.types.join(","));
  if (f.prices.length) q.set("price", f.prices.map((p) => p.length).join(","));
  if (f.parking) q.set("parking", "1");
  if (f.kids) q.set("kids", "1");
  if (f.noChains) q.set("local", "1");
  // keep commas readable in the address bar
  return q.toString().replaceAll("%2C", ",");
}

export const hasFilters = (f: Filters) =>
  f.q.trim() !== "" || f.types.length > 0 || f.prices.length > 0 || f.parking || f.kids || f.noChains;

/** Case- and accent-insensitive text for search. */
const fold = (s: string) =>
  s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

export function matchesSearch(p: Place, q: string): boolean {
  const words = fold(q).split(/\s+/).filter(Boolean);
  const hay = fold([p.name, p.area, p.cuisine, p.chain].filter(Boolean).join(" "));
  return words.every((w) => hay.includes(w));
}

export function applyFilters(places: Place[], f: Filters): Place[] {
  return places.filter(
    (p) =>
      (!f.q.trim() || matchesSearch(p, f.q)) &&
      (!f.types.length || f.types.includes(p.type)) &&
      (!f.prices.length || (p.price !== undefined && f.prices.includes(p.price))) &&
      (!f.parking || p.parking === true) &&
      (!f.kids || p.kidFriendly === true) &&
      (!f.noChains || !p.chain),
  );
}
