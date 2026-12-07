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
