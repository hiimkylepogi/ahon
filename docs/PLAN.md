# Ahon — Plan

Started: 2026-12-07

## Decisions (2026-12-07)
- Name: **Ahon** ("going up" to Tagaytay)
- Scope: **day trips only** (no overnight stays)
- Copy: **Taglish**

## The pitch (one sentence)
Plan a Tagaytay day trip that dodges the traffic: pick your spots, and the site orders them and tells you when to leave.

## Why it's different from a normal travel site
Other sites list places. This one plans around **when to go**, because the trip is decided by traffic.
I live nearby, so I know the local stuff (busy hours, chokepoints, Sunday exodus) that tourists don't.

## Name ideas (made-up brand, safe to make public)
- **Ahon**: "going up" to Tagaytay
- **Sakto**: the timing is just right
- **Lakad Tagaytay**
- **Hamog**: the fog

## Who uses it
- Barkada / families from Manila planning a weekend trip
- Couples planning a date day
- First-timers who don't know what's near what

## MVP features (version 1)
1. **Browse places**: cafes, viewpoints, food, attractions, pasalubong. Filter by type, price, "good for kids", "has parking"
2. **Build a trip**: add places to a day, drag to reorder
3. **Map**: pins + the route between stops
4. **Timing helper (the star feature)**:
   - Each place has "busy hours" I fill in from local knowledge
   - Warn if a stop lands in its peak time ("Mahogany Market is packed 11am–1pm on weekends")
   - Suggest a "leave Manila by" time and a "head home before" time
   - "Auto-sort" button: reorders stops to avoid peaks and backtracking
5. **Save & share**: shareable link to the itinerary (no login needed in v1)

## Version 2 ideas (later)
- Live traffic from a maps API (Google Maps / TomTom free tier)
- Accounts to save multiple trips
- Weather/fog forecast for viewpoints
- Rainy-day alternatives
- Sample ready-made itineraries ("Coffee crawl", "Family day", "Budget trip")
- Mobile-friendly "trip day" mode: next stop + leave-now alert

## Stack (reuse what I know from Silong)
- Next.js + TypeScript + Tailwind
- Map: Leaflet + OpenStreetMap (free, no API key)
- Routing / travel time: OSRM or OpenRouteService (free)
- Drag and drop: dnd-kit
- Data v1: a `places.ts` file (like `lib/menu.ts` in Silong); Supabase later if I add accounts
- Hosting: Vercel

## Data I need to collect (my local advantage)
For each place: name, type, area, coordinates, opening hours, price range, busy hours (weekday/weekend), parking, a photo I took myself.
Start with ~20 places. Use my own photos or free-license ones, not photos copied from the businesses.

Also list the traffic chokepoints and bad times I know from experience (e.g. weekend mornings going up, Sunday afternoon going down).

## Pages
- Home: pitch + "Start planning" button + sample trips
- Explore: place cards + filters + map
- Planner: day timeline on the left, map on the right, timing warnings
- Shared trip: read-only view of an itinerary
- About: why I built it (the traffic story — great for the portfolio)

## Milestones
- [ ] Week 1: collect 20 places + busy hours, design the look, set up the Next.js project
- [ ] Week 2: Explore page with filters + map
- [ ] Week 3: Planner with drag-and-drop + route on the map
- [ ] Week 4: Timing helper + auto-sort + share link, deploy to Vercel, add to portfolio

## Open questions
- Day trips only, or overnight stays too?
- Starting point: Manila only, or let users pick (Laguna, Cavite, Batangas)?
- Filipino, English, or Taglish copy?
