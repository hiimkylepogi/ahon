# Places

The place list comes from **OpenStreetMap**, with **local knowledge** layered on top.

- `npm run data:osm` fetches every cafe, restaurant, attraction, pasalubong shop, hotel and ATM inside Tagaytay's city boundary into `data/osm/tagaytay.json`, and writes the readable list to [`places-candidates.md`](places-candidates.md). Re-run it any time; it never touches local knowledge.
- [`lib/places.local.ts`](../lib/places.local.ts) holds what OSM doesn't know, keyed by place id (ids are in the candidates list):
  - **busy hours** (weekday / weekend), the most important part, since that's what makes Ahon useful
  - opening hours, price, parking, kid-friendly, typical stay
  - `hidden: true` for duplicates, closed or irrelevant places; `type` to fix a category or bring in a place OSM files under hotels
- Hotels and resorts are kept in the data but not shown (day trips only). ATMs and banks are a map layer on Explore.
- Place data © OpenStreetMap contributors (ODbL): keep the credit on the site.

## Traffic chokepoints and bad times

| Road / spot | Direction | When it's bad | Tip |
|---|---|---|---|
|  |  |  |  |
