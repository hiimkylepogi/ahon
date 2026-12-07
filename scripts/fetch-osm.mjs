// Fetches Tagaytay places, hotels and ATMs from OpenStreetMap (Overpass API) and writes:
//   data/osm/tagaytay.json      normalized data the site reads (lib/places.ts, lib/atms.ts)
//   docs/places-candidates.md   the same list as tables, for picking and adding local knowledge
//
// Run: npm run data:osm
// Data © OpenStreetMap contributors, ODbL (https://www.openstreetmap.org/copyright).
import fs from "node:fs";

const QUERY = `[out:json][timeout:90];
area["name"="Tagaytay"]["boundary"="administrative"]->.t;
(
  nwr["amenity"~"^(restaurant|cafe|fast_food|food_court|ice_cream|bar|marketplace|atm|bank)$"](area.t);
  nwr["tourism"~"^(attraction|viewpoint|museum|theme_park|zoo|gallery|hotel|resort|guest_house|picnic_site)$"](area.t);
  nwr["leisure"~"^(park|garden|water_park)$"]["name"](area.t);
  nwr["shop"~"^(bakery|confectionery|pastry|deli|farm)$"](area.t);
  nwr["amenity"="place_of_worship"]["name"](area.t);
);
out center tags;`;

/** OSM tags -> Ahon category. `null` = skip. */
function categorize(t) {
  if (t.amenity === "atm" || (t.amenity === "bank" && t.atm !== "no")) return "atm";
  if (["hotel", "resort", "guest_house"].includes(t.tourism)) return "hotel";
  if (t.amenity === "cafe") return "cafe";
  if (t.tourism === "viewpoint") return "viewpoint";
  if (["restaurant", "fast_food", "food_court", "ice_cream", "bar", "marketplace"].includes(t.amenity)) return "food";
  if (["bakery", "confectionery", "pastry", "deli", "farm"].includes(t.shop)) return "pasalubong";
  if (t.amenity === "place_of_worship") return "church"; // private convents etc. are hidden in lib/places.local.ts
  if (t.tourism || t.leisure) return "attraction";
  return null;
}

const slug = (s) =>
  s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// Public Overpass servers are often busy, so try each one (twice) before giving up.
const SERVERS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
];

async function query() {
  for (let attempt = 0; attempt < 2; attempt++) {
    for (const url of SERVERS) {
      try {
        const res = await fetch(url, {
          method: "POST",
          headers: { "content-type": "application/x-www-form-urlencoded", "user-agent": "ahon-dev/0.1" },
          body: new URLSearchParams({ data: QUERY }),
          signal: AbortSignal.timeout(120_000),
        });
        if (res.ok) return await res.json();
        console.warn(`${new URL(url).host}: HTTP ${res.status}, trying next server`);
      } catch (err) {
        console.warn(`${new URL(url).host}: ${err.message}, trying next server`);
      }
    }
    await new Promise((r) => setTimeout(r, 5000));
  }
  throw new Error("All Overpass servers failed. Try again in a few minutes.");
}

const { elements } = await query();

const rows = [];
for (const e of elements) {
  const t = e.tags ?? {};
  const category = categorize(t);
  if (!category) continue;
  const name = t.name ?? t["name:en"] ?? t.brand ?? t.operator;
  if (!name) continue; // unnamed points can't be shown or picked
  const lat = e.lat ?? e.center?.lat;
  const lng = e.lon ?? e.center?.lon;
  if (lat == null || lng == null) continue;
  rows.push({
    osmId: `${e.type}/${e.id}`,
    name: name.trim(),
    category,
    kind: t.amenity ?? t.tourism ?? t.leisure ?? t.shop,
    lat: +lat.toFixed(6),
    lng: +lng.toFixed(6),
    ...(t.opening_hours && { hours: t.opening_hours }),
    ...(t.cuisine && { cuisine: t.cuisine.replaceAll(";", ", ").replaceAll("_", " ") }),
    ...(t.brand && { brand: t.brand }),
    ...((t.website || t["contact:website"]) && { website: t.website || t["contact:website"] }),
    ...((t["addr:street"] || t["addr:barangay"]) && { street: t["addr:street"] ?? t["addr:barangay"] }),
  });
}

// Stable ids: the name slug, plus the end of the OSM id when two places share a name.
rows.sort((a, b) => a.name.localeCompare(b.name) || a.osmId.localeCompare(b.osmId));
const counts = {};
for (const r of rows) counts[slug(r.name)] = (counts[slug(r.name)] ?? 0) + 1;
for (const r of rows) r.id = counts[slug(r.name)] > 1 ? `${slug(r.name)}-${r.osmId.split("/")[1].slice(-4)}` : slug(r.name);

fs.mkdirSync("data/osm", { recursive: true });
fs.writeFileSync(
  "data/osm/tagaytay.json",
  JSON.stringify({ fetched: new Date().toISOString().slice(0, 10), license: "© OpenStreetMap contributors, ODbL", places: rows }, null, 1) + "\n",
);

// Candidates doc
const SECTIONS = [
  ["cafe", "Cafes"],
  ["viewpoint", "Viewpoints"],
  ["attraction", "Pasyalan (attractions, parks, museums)"],
  ["church", "Simbahan (churches, chapels, shrines, temples)"],
  ["pasalubong", "Pasalubong (bakeries, buko pie, fruit stands)"],
  ["food", "Kainan (restaurants, fast food, bars, markets)"],
  ["hotel", "Hotels, resorts, guest houses (not shown on the site: day trips only)"],
  ["atm", "ATMs and banks (shown as a map layer on Explore)"],
];
const esc = (s) => String(s ?? "").replaceAll("|", "\\|");
let md = `# Place candidates from OpenStreetMap

Fetched ${new Date().toISOString().slice(0, 10)} with \`npm run data:osm\`. Data © OpenStreetMap contributors (ODbL).
Generated file: don't edit by hand, it is overwritten on every fetch.

To add local knowledge (busy hours, price, parking, kid-friendly, stay time) or hide a place,
use its **id** in \`lib/places.local.ts\`. Chains are marked with their brand.

`;
for (const [cat, title] of SECTIONS) {
  const list = rows.filter((r) => r.category === cat);
  md += `## ${title} (${list.length})\n\n| id | Name | Kind | Street | OSM hours | Cuisine | Chain |\n|---|---|---|---|---|---|---|\n`;
  for (const r of list) md += `| \`${r.id}\` | ${esc(r.name)} | ${r.kind} | ${esc(r.street)} | ${esc(r.hours)} | ${esc(r.cuisine)} | ${esc(r.brand)} |\n`;
  md += "\n";
}
fs.writeFileSync("docs/places-candidates.md", md);

const byCat = Object.fromEntries(SECTIONS.map(([c]) => [c, rows.filter((r) => r.category === c).length]));
console.log(`Saved ${rows.length} places`, byCat);
