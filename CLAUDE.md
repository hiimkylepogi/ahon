# Ahon

Tagaytay day-trip itinerary builder that plans around traffic. Portfolio project #2 (after Silong Coffee House Tagaytay).

- Full plan, features and milestones: `docs/PLAN.md`
- Place data notes: `docs/places.md`
- Daily progress: `docs/LOG.md` (add a dated entry at the end of each session)

## Decisions
- Day trips only. Copy is Taglish: casual, friendly, mixing Filipino and English naturally.
- Ahon is a made-up brand, so the site can be public. Use only photos Kyle took or free-license images, never photos copied from businesses.
- Stack (planned): Next.js + TypeScript + Tailwind, Leaflet + OpenStreetMap, OSRM/OpenRouteService for routes, dnd-kit, Vercel. Same base as Silong.

## Working rules
- Work only inside this folder. Other projects in D:\Projects are separate repos; don't touch them.
- `graphify-out/` is generated: don't edit it by hand, and don't commit it. Rebuild with `powershell -File D:\Projects\graphify-setup.ps1 D:\Projects\Ahon`.
