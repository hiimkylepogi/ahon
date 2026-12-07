# Places

The place list comes from **OpenStreetMap**, with **local knowledge** layered on top.

- `npm run data:osm` fetches every cafe, restaurant, attraction, pasalubong shop, hotel and ATM inside Tagaytay's city boundary into `data/osm/tagaytay.json`, and writes the readable list to [`places-candidates.md`](places-candidates.md). Re-run it any time; it never touches local knowledge.
- [`lib/places.local.ts`](../lib/places.local.ts) holds what OSM doesn't know, keyed by place id (ids are in the candidates list):
  - **busy hours** (weekday / weekend), the most important part, since that's what makes Ahon useful
  - opening hours, price, parking, kid-friendly, typical stay
  - `hidden: true` for duplicates, closed or irrelevant places; `type` to fix a category or bring in a place OSM files under hotels
- Hotels and resorts are kept in the data but not shown (day trips only). ATMs and banks are a map layer on Explore.
- Place data © OpenStreetMap contributors (ODbL): keep the credit on the site.

## Photos

Free-license photos from **Wikimedia Commons** (never Google Maps or business photos: their terms don't allow it).

- `npm run data:photos` matches places to Commons photos (the place's Wikidata image, a Commons category named after it, or a geotagged photo taken there whose file name matches) and saves them with author and license in `data/photos/commons.json`. Review list: [`photo-candidates.md`](photo-candidates.md).
- Fix matches in `data/photos/choices.json`: `prefer` picks a specific Commons file for a place, `rejectFiles` / `rejectPlaces` drop wrong ones. Then re-run.
- Every Commons photo shows its credit (author · license, linked to the file page). Keep that: CC BY / BY-SA require it.
- Photos load straight from Wikimedia, nothing is stored in the repo. Downloads are cached for a day in `node_modules/.cache/ahon-photos` (`--fresh` to skip).
- Most restaurants and cafes have no free photo. For those, Kyle's own photos: set `photo: "/places/<file>.jpg"` (file in `public/places/`) for the place in `lib/places.local.ts`, no credit needed.

## Traffic chokepoints and bad times

The planner adds these delays to any drive that passes the spot during a slow window (`lib/traffic.ts`).
"Up" is the drive in to Tagaytay, "down" the drive home, "any" every drive (also between stops).

**Starting estimates, not measured.** The spots are well-known bottlenecks on the routes the planner uses
(Aguinaldo Hwy from Manila/Imus, Sta. Rosa–Tagaytay Rd from Laguna), but the windows and minutes are guesses.
Kyle: correct them from experience, add the ones you know (e.g. Talisay road from Batangas), and edit `lib/traffic.ts` to match.
The site labels these delays "(tantya)" until then.

| Road / spot | Direction | Slow when | Extra |
|---|---|---|---|
| Aguinaldo Hwy, Imus | any | weekdays 6:30–9AM / 5–8PM | +10 / +15 mins |
|  | down | Sun 3–9PM · Sat 3–8PM | +15 / +10 mins |
|  | up | weekends 7–11AM | +10 mins |
| Aguinaldo Hwy, Dasmariñas (Pala-pala to Salitran) | any | weekdays 6:30–9AM / 5–8PM | +15 / +20 mins |
|  | down | Sun 2–9PM · Sat 3–8PM | +25 / +15 mins |
|  | up | weekends 7–11AM | +20 mins |
| Aguinaldo Hwy, Silang (bayan) | any | weekdays 7–9AM / 5–7PM | +10 mins |
|  | down | Sun 2–8PM · Sat 3–8PM | +20 / +10 mins |
|  | up | weekends 7–11AM | +15 mins |
| Sta. Rosa–Tagaytay Rd, Sta. Rosa (Paseo/Nuvali) | any | weekdays 5–8PM | +15 mins |
|  | down | Sun 2–8PM · Sat 3–8PM | +20 / +10 mins |
|  | up | weekends 8–11AM | +15 mins |
| Rotonda / Olivarez, Tagaytay | any | weekends 10AM–7PM · weekdays 5–7PM | +10 / +5 mins |
| Tagaytay–Nasugbu Hwy, Sky Ranch | any | weekends 10AM–6PM | +10 mins |
