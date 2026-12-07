# Ahon — Log

## 2026-12-07
- Picked the idea in the Brainstorm Room (D:\Brainstorm Room\ideas\inbox.md)
- Decided: name Ahon, day trips only, Taglish copy
- Set up this project folder, git, graphify graph and Obsidian vault
- Next: fill `docs/places.md` with 20 places + busy hours, design the look
- Set up the Next.js 16 project (TypeScript, Tailwind 4, App Router, ESLint). Build passes.
- Placeholder home page; `lib/places.ts` holds the `Place` and `Chokepoint` types (empty data for now)
- Added a "Stay (mins)" column to `docs/places.md` to match the type (needed for scheduling)
- Home page v1, styled after a Dribbble travel shot (inspo kept in `docs/inspo/`, git-ignored): serif hero, trip-starter bar (alis from / kailan / kasama), sample-trip carousel, "Paano gumagana" timeline demo with a busy-hour warning
- Photos: none yet; `components/ridge-art.tsx` is an original SVG placeholder. Set real photos in `lib/photos.ts` and `lib/sample-trips.ts`
- Next: real photos, check demo timeline times (5:30 alis, 3:00 PM uwi) against local knowledge, then Explore page
- Scroll animations: `components/reveal.tsx` fades text and images up out of a blur (or zooms them in), staggered, when they scroll into view. Off for reduced-motion; content stays visible without JS
- Explore page (`/explore`): type/price/parking/kid-friendly filters kept in the URL, place cards with busy-hour line, Leaflet map with numbered pins (hover/click syncs with cards), OSM tiles (CARTO now needs an API key)
- 7 SAMPLE places in `lib/places.sample.ts`: real public spots with OSM coordinates, but hours/price/parking/busy are guesses (shown with "Sample data" badges). Replace with the real list.
- Shared `components/site-header.tsx`; home "Cafes/Viewpoints…" links now open Explore pre-filtered
- Planner (`/plan`): stops timeline with arrive/leave times, drag to reorder (dnd-kit, mouse + keyboard), add from a list or from map dots, remove, day + arrival-time settings. Trip saved in localStorage; `?trip=`, `?add=`, `?day=` seed it (home cards and trip-starter link here)
- Driving times + road line from the public OSRM server (free-flow, no traffic); straight-line estimate if it fails. Busy-hour and opening-hour warnings per stop (`lib/schedule.ts`)
- Next (week 4): auto-sort, "leave Manila by" / "head home before", share link
- Real places: `npm run data:osm` pulls Tagaytay from OpenStreetMap (not Google Maps: its terms don't allow scraping or reusing its data). 369 places on the site (42 cafes, 270 kainan, 35 pasalubong, 19 pasyalan, 3 viewpoints), 125 hotels kept out (day trips only), 28 ATMs/banks as a map layer. Readable list in `docs/places-candidates.md`
- Local knowledge goes in `lib/places.local.ts` by place id (busy hours, price, parking…, hide/recategorize). Unknown fields now show "hindi pa alam" instead of guesses; sample data removed
- Explore: search, "Walang chains", show-more paging, ATM toggle; filters for price/parking/kids only appear once some place has that data. Planner picker: search + map dots for listed places
- Next: Kyle adds busy hours for the ~20 key spots, and the traffic chokepoints
- Simbahan: new place type. All named places of worship come in from OSM; 33 shown (Lourdes, Old Lourdes, Pink Sisters, Padre Pio, St. Anne's, Miao de Chan…), 23 private convents/seminaries/retreat houses hidden in `lib/places.local.ts`. New "Visita Iglesia sa Tagaytay" sample trip
- English option: FIL/EN button in the header. Taglish stays at the plain URLs (`/explore`), English lives at `/en/...`; the choice is remembered in the `ahon-lang` cookie (`proxy.ts` redirects). Switching keeps the page, filters and trip. All copy is in `lib/i18n.ts`; place names stay as in OSM. Pages moved under `app/[lang]/`, both languages prerendered
- Planner: "Tagal dito" −/+ stepper on each stop (15-min steps, 15 mins to 8h). Leave time and every later stop update right away; custom stays are saved with the trip and can be reset to the place's default
- Photos from Wikimedia Commons (`npm run data:photos`), not Google Maps (its terms forbid reusing its photos). 10 places on the site have one: People's Park, Sky Ranch, Lourdes Church, Mahogany Market, Tagaytay Bulaluhan, Balay Dako, Starbucks (view), Tagaytay Highlands, 41st Division Shrine, Puzzle Mansion. Each photo shows author · license. Matches checked by eye; fixes in `data/photos/choices.json`. Sample trip cards borrow a stop's photo. Explore lists places with photos first (after busy-hour ones)
- Next: Kyle's own photos for the cafes/restaurants Commons doesn't cover
- Home hero: background is Harvey Tan Villarino's Tagaytay ridge road over Taal Lake (Pexels, free to use; saved in `public/photos/`), corner card is Taal Volcano at dusk from a bangka (Emmigren, CC BY-SA 4.0, Commons). Both credited in the footer; set in `lib/photos.ts`. Reference photos from a travel blog, a tour site and a © Yen Baet watermark were not used (not free to reuse)
