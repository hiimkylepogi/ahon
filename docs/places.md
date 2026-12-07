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

| Road / spot | Direction | When it's bad | Tip |
|---|---|---|---|
|  |  |  |  |
