// Finds a free-license photo for each place on Wikimedia Commons, with the credit its license needs.
// Run: npm run data:photos   (after npm run data:osm)
//
// Three ways a photo is matched, all checked against the place name:
//   1. wikidata: the place has a Wikidata item (found by location) whose main image is set
//   2. category: a Commons category under "Tagaytay" is named after the place (most photos aren't geotagged)
//   3. nearby:   a photo on Commons taken right at the place, whose file name matches the place name
//
// Writes data/photos/commons.json (used by lib/places.ts) and docs/photo-candidates.md (for review).
// Review choices live in data/photos/choices.json: `prefer` picks a Commons file for a place,
// `rejectFiles` and `rejectPlaces` drop wrong matches. Edit it, then run again.
// Photos are shown from upload.wikimedia.org (hotlinking is allowed), so nothing is downloaded.
import fs from "node:fs";

const UA = "AhonDev/0.1 (Tagaytay day-trip planner, portfolio project)";
const COMMONS = "https://commons.wikimedia.org/w/api.php";
const WIDTH = 960; // a standard Wikimedia thumbnail width
const CENTER = { lat: 14.1153, lng: 120.9621 };

// Downloads are cached for a day so re-running after a reject doesn't hit Wikimedia again. --fresh skips it.
const CACHE = "node_modules/.cache/ahon-photos";
const fresh = process.argv.includes("--fresh");
async function cached(name, fn) {
  const path = `${CACHE}/${name}.json`;
  if (!fresh && fs.existsSync(path) && Date.now() - fs.statSync(path).mtimeMs < 86_400_000) return JSON.parse(fs.readFileSync(path, "utf8"));
  const value = await fn();
  fs.mkdirSync(CACHE, { recursive: true });
  fs.writeFileSync(path, JSON.stringify(value));
  return value;
}

const osm = JSON.parse(fs.readFileSync("data/osm/tagaytay.json", "utf8"));
const CHOICES = "data/photos/choices.json";
const choices = {
  prefer: {},
  rejectFiles: [],
  rejectPlaces: [],
  ...(fs.existsSync(CHOICES) ? JSON.parse(fs.readFileSync(CHOICES, "utf8")) : {}),
};
const fileName = (f) => f.replace(/^File:/, "").replaceAll("_", " ");
const rejectedFiles = new Set(choices.rejectFiles.map(fileName));
const places = osm.places.filter((p) => p.category !== "atm" && !choices.rejectPlaces.includes(p.id));

// --- name matching ---------------------------------------------------------------------------

const fold = (s) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/['’]s\b/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

// Words that say nothing about which place it is.
const STOP = new Set(
  "the of and de del la las los ng sa at by in on to a an tagaytay city cavite philippines ph branch inc corp co ltd new old main".split(" "),
);
// Words that are a real part of the name but too common to match on alone.
const GENERIC = new Set(
  "cafe coffee restaurant resto grill bar kitchen hall house shop store bakery market chapel church parish shrine park garden hotel resort inn view point viewpoint ridge lodge farm food foods station center centre mall square plaza place spot".split(
    " ",
  ),
);

const tokens = (s) => fold(s).split(" ").filter((w) => w.length > 1 && !STOP.has(w));

/** 0..1: how much of the place name shows up in the other text. Needs one distinctive word to match. */
function nameScore(placeName, text) {
  const want = [...new Set(tokens(placeName))];
  if (!want.length) return 0;
  const have = new Set(tokens(text));
  const hit = want.filter((w) => have.has(w));
  if (!hit.some((w) => !GENERIC.has(w) && w.length > 2)) return 0;
  return hit.length / want.length;
}

/** Either name contains the other (e.g. "Puzzle Mansion" vs "Puzzle Mansion Museum Bread and Breakfast"). */
const sameName = (a, b) => Math.max(nameScore(a, b), nameScore(b, a));
/** Both names mostly cover each other: stricter, for category names, which have no location to check. */
const closeName = (a, b) => Math.min(nameScore(a, b), nameScore(b, a));

const distance = (a, b) => {
  const R = 6371000;
  const rad = (d) => (d * Math.PI) / 180;
  const h =
    Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};

// --- requests --------------------------------------------------------------------------------

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Fetch JSON, waiting it out when Wikimedia says we're going too fast (429). Fails loudly, never silently. */
async function getJson(url, init = {}) {
  let lastError;
  for (let attempt = 0; attempt < 6; attempt++) {
    try {
      const res = await fetch(url, { ...init, headers: { "user-agent": UA, ...init.headers }, signal: AbortSignal.timeout(60_000) });
      if (res.ok) return await res.json();
      lastError = new Error(`HTTP ${res.status}`);
      if (res.status !== 429 && res.status < 500) break;
      const wait = Number(res.headers.get("retry-after")) || 30;
      console.warn(`  ${res.status}, waiting ${wait}s…`);
      await sleep(wait * 1000);
    } catch (err) {
      lastError = err;
      await sleep(5000);
    }
  }
  throw lastError;
}

const commons = (params) => getJson(`${COMMONS}?${new URLSearchParams({ format: "json", formatversion: "2", ...params })}`);


// --- 1. Wikidata items with an image, around Tagaytay -----------------------------------------

async function wikidataImages() {
  const sparql = `SELECT ?item ?label ?img ?coord WHERE {
    SERVICE wikibase:around { ?item wdt:P625 ?coord. bd:serviceParam wikibase:center "Point(${CENTER.lng} ${CENTER.lat})"^^geo:wktLiteral; wikibase:radius "14". }
    ?item wdt:P18 ?img.
    ?item rdfs:label ?label. FILTER(LANG(?label) IN ("en", "tl", "fil"))
  }`;
  const data = await getJson(`https://query.wikidata.org/sparql?${new URLSearchParams({ query: sparql, format: "json" })}`, {
    headers: { accept: "application/sparql-results+json" },
  });
  return data.results.bindings.map((b) => {
    const [lng, lat] = b.coord.value.match(/-?[\d.]+/g).map(Number);
    return {
      item: b.item.value.split("/").pop(),
      label: b.label.value,
      file: decodeURIComponent(b.img.value.split("/").pop()).replaceAll("_", " "),
      coords: { lat, lng },
    };
  });
}

// --- 2. Commons categories under "Tagaytay" ---------------------------------------------------------

const MAX_CATEGORIES = 150;

async function members(category, type, limit = 500) {
  const data = await commons({ action: "query", list: "categorymembers", cmtitle: category, cmtype: type, cmlimit: String(limit) });
  await sleep(1000);
  return (data.query?.categorymembers ?? []).map((m) => m.title);
}

/** Category names under Category:Tagaytay, two levels down. */
async function tagaytayCategories() {
  const seen = new Set(["Category:Tagaytay"]);
  let level = ["Category:Tagaytay"];
  for (let depth = 0; depth < 2 && seen.size < MAX_CATEGORIES; depth++) {
    const next = [];
    for (const cat of level) {
      for (const sub of await members(cat, "subcat")) {
        if (seen.size >= MAX_CATEGORIES) break;
        if (seen.has(sub)) continue;
        seen.add(sub);
        next.push(sub);
      }
    }
    level = next;
  }
  console.log(`Commons: ${seen.size} categories under Tagaytay`);
  return [...seen];
}

// --- 3. Every geotagged Commons photo in the area --------------------------------------------------
// One request per map tile (split further where a tile is full), then matched to places locally:
// a few dozen requests instead of one per place.

const RADIUS = { attraction: 400, viewpoint: 400, church: 200, hotel: 250 }; // metres; default 120
const LIMIT = 500; // most results the API gives per request

async function areaFiles() {
  const pad = 0.006;
  const box = {
    n: Math.max(...places.map((p) => p.lat)) + pad,
    s: Math.min(...places.map((p) => p.lat)) - pad,
    e: Math.max(...places.map((p) => p.lng)) + pad,
    w: Math.min(...places.map((p) => p.lng)) - pad,
  };
  const files = new Map();
  const queue = [];
  const step = 0.04; // ~4 km tiles to start
  for (let n = box.n; n > box.s; n -= step)
    for (let w = box.w; w < box.e; w += step) queue.push({ n, s: Math.max(n - step, box.s), w, e: Math.min(w + step, box.e) });

  let requests = 0;
  while (queue.length) {
    const t = queue.shift();
    const data = await commons({
      action: "query",
      list: "geosearch",
      gsbbox: `${t.n}|${t.w}|${t.s}|${t.e}`,
      gsnamespace: "6",
      gslimit: String(LIMIT),
      gsprop: "",
    });
    requests++;
    const found = data.query?.geosearch ?? [];
    if (found.length >= LIMIT && t.n - t.s > 0.002) {
      // full tile: split in four and ask again, so nothing is cut off
      const midLat = (t.n + t.s) / 2;
      const midLng = (t.w + t.e) / 2;
      queue.push({ n: t.n, s: midLat, w: t.w, e: midLng }, { n: t.n, s: midLat, w: midLng, e: t.e });
      queue.push({ n: midLat, s: t.s, w: t.w, e: midLng }, { n: midLat, s: t.s, w: midLng, e: t.e });
    } else {
      for (const g of found) files.set(g.title, { file: g.title.replace(/^File:/, ""), lat: g.lat, lng: g.lon });
    }
    await sleep(1000);
  }
  console.log(`Commons: ${files.size} geotagged files in the area (${requests} requests)`);
  return [...files.values()];
}

// --- file details and license -------------------------------------------------------------------

const FREE = /^(cc0|cc[ -]by(-sa)?[ -]\d|public domain|pd\b|no restrictions)/i;
const NOT_A_PHOTO = /\b(map|logo|locator|seal|flag|diagram|plan|svg|signage|menu)\b/i;
const stripHtml = (s = "") =>
  s
    .replace(/<[^>]*>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();

async function fileInfo(files) {
  const info = new Map();
  for (let i = 0; i < files.length; i += 40) {
    const batch = files.slice(i, i + 40);
    const data = await commons({
      action: "query",
      titles: batch.map((f) => `File:${f}`).join("|"),
      prop: "imageinfo",
      iiprop: "url|size|mime|extmetadata",
      iiurlwidth: String(WIDTH),
    });
    for (const page of data.query?.pages ?? []) {
      const ii = page.imageinfo?.[0];
      if (!ii) continue;
      const meta = ii.extmetadata ?? {};
      const license = stripHtml(meta.LicenseShortName?.value);
      info.set(page.title.replace(/^File:/, ""), {
        src: (ii.thumburl ?? ii.url).split("?")[0], // drop tracking params
        width: ii.thumbwidth ?? ii.width,
        height: ii.thumbheight ?? ii.height,
        fullWidth: ii.width,
        mime: ii.mime,
        page: ii.descriptionurl,
        author: stripHtml(meta.Artist?.value) || stripHtml(meta.Credit?.value) || "Unknown author",
        license,
        licenseUrl: meta.LicenseUrl?.value,
        free: FREE.test(license),
      });
    }
    await sleep(1000);
  }
  return info;
}

const usable = (file, info) =>
  info &&
  info.free &&
  /^image\/(jpeg|webp)$/.test(info.mime) &&
  info.fullWidth >= 800 &&
  !NOT_A_PHOTO.test(fold(file)) &&
  !rejectedFiles.has(file);

// --- run ------------------------------------------------------------------------------------------

console.log(`Looking for photos of ${places.length} places…`);

const wd = await cached("wikidata", wikidataImages).catch((err) => {
  console.warn(`Wikidata query failed (${err.message}), using nearby photos only`);
  return [];
});
console.log(`Wikidata: ${wd.length} items with an image around Tagaytay`);

const area = await cached("area", areaFiles);
const categories = await cached("categories", tagaytayCategories);

// Names shared by several places (chain branches) can't be matched without a location.
const nameCount = {};
for (const p of places) nameCount[fold(p.name)] = (nameCount[fold(p.name)] ?? 0) + 1;
const placeCats = places.map((p) =>
  nameCount[fold(p.name)] > 1
    ? []
    : categories.filter((c) => c !== "Category:Tagaytay" && closeName(p.name, c.replace(/^Category:/, "").replace(/(.*?)/g, "")) >= 0.6),
);
const neededCats = [...new Set(placeCats.flat())];
const catFiles = await cached("category-files", async () => {
  const out = {};
  for (const c of neededCats) out[c] = (await members(c, "file", 30)).map((f) => f.replace(/^File:/, ""));
  return out;
});
for (const c of neededCats.filter((c) => !(c in catFiles))) {
  catFiles[c] = (await members(c, "file", 30)).map((f) => f.replace(/^File:/, ""));
  fs.writeFileSync(`${CACHE}/category-files.json`, JSON.stringify(catFiles));
}
const nearby = places.map((p) =>
  area
    .map((f) => ({ file: f.file, dist: distance({ lat: p.lat, lng: p.lng }, f) }))
    .filter((f) => f.dist <= (RADIUS[p.category] ?? 120)),
);

// Candidates per place, before the license check.
const candidates = places.map((p, i) => {
  const list = [];
  for (const w of wd) {
    const d = distance({ lat: p.lat, lng: p.lng }, w.coords);
    const score = sameName(p.name, w.label);
    if (d < 600 && score >= 0.67) list.push({ file: w.file, via: "wikidata", ref: w.item, dist: Math.round(d), score });
  }
  for (const c of placeCats[i]) {
    for (const f of catFiles[c] ?? []) list.push({ file: f, via: "category", ref: c, dist: 0, score: 1 });
  }
  for (const n of nearby[i]) {
    const score = nameScore(p.name, n.file.replace(/\.\w+$/, ""));
    if (score >= 0.67) list.push({ file: n.file, via: "nearby", dist: Math.round(n.dist), score });
  }
  const chosen = choices.prefer[p.id];
  if (chosen) list.push({ file: fileName(chosen), via: "chosen", dist: 0, score: 1 });
  return list;
});

const allFiles = [...new Set(candidates.flat().map((c) => c.file))];
console.log(`Checking licenses of ${allFiles.length} candidate files…`);
const infoCache = await cached("info", () => ({}));
const missing = allFiles.filter((f) => !(f in infoCache));
if (missing.length) {
  Object.assign(infoCache, Object.fromEntries(await fileInfo(missing)));
  fs.writeFileSync(`${CACHE}/info.json`, JSON.stringify(infoCache));
}
const info = new Map(Object.entries(infoCache));

const RANK = { chosen: -1, wikidata: 0, category: 1, nearby: 2 };
// Best per place: Wikidata's own image first, then the best name match, then the closest.
const photos = {};
const review = [];
places.forEach((p, i) => {
  const ok = candidates[i]
    .filter((c) => usable(c.file, info.get(c.file)))
    .sort((a, b) => RANK[a.via] - RANK[b.via] || b.score - a.score || a.dist - b.dist);
  if (!ok.length) return;
  const best = ok[0];
  const fi = info.get(best.file);
  photos[p.id] = {
    src: fi.src,
    width: fi.width,
    height: fi.height,
    file: best.file,
    page: fi.page,
    author: fi.author,
    license: fi.license,
    ...(fi.licenseUrl && { licenseUrl: fi.licenseUrl }),
    via: best.via,
  };
  review.push({ place: p, best, others: ok.length - 1 });
});

fs.mkdirSync("data/photos", { recursive: true });
fs.writeFileSync(
  "data/photos/commons.json",
  JSON.stringify({ fetched: new Date().toISOString().slice(0, 10), source: "Wikimedia Commons", photos }, null, 1) + "\n",
);
if (!fs.existsSync(CHOICES)) fs.writeFileSync(CHOICES, JSON.stringify(choices, null, 2) + "\n");

const esc = (s) => String(s ?? "").replaceAll("|", "\\|");
let md = `# Place photos from Wikimedia Commons

Fetched ${new Date().toISOString().slice(0, 10)} with \`npm run data:photos\`. Generated file: don't edit by hand.

Check each photo really shows the place. In \`data/photos/choices.json\`: put a wrong file in \`rejectFiles\`,
a place that shouldn't get a photo in \`rejectPlaces\`, or pick a better Commons file with
\`prefer\` (\`{ "place-id": "File name.jpg" }\`). Then run \`npm run data:photos\` again.
"chosen" = picked by hand in choices.json. "wikidata" = the place's own Wikidata image (most reliable). "category" = from a Commons category named after
the place. "nearby" = taken within a few hundred metres and its file name matches the place name.

${review.length} of ${places.length} places have a photo (hotels included here but not shown on the site).

| id | Place | Photo | Via | Distance / category | Author · License |
|---|---|---|---|---|---|
`;
for (const r of review.sort((a, b) => a.place.category.localeCompare(b.place.category) || a.place.name.localeCompare(b.place.name))) {
  const ph = photos[r.place.id];
  md += `| \`${r.place.id}\` | ${esc(r.place.name)} (${r.place.category}) | [${esc(r.best.file)}](${ph.page}) | ${r.best.via} | ${r.best.via === "category" ? esc(r.best.ref) : `${r.best.dist} m`} | ${esc(ph.author)} · ${esc(ph.license)} |\n`;
}
fs.writeFileSync("docs/photo-candidates.md", md);

const byCat = {};
for (const r of review) byCat[r.place.category] = (byCat[r.place.category] ?? 0) + 1;
console.log(`Saved photos for ${review.length} places`, byCat);
