import type { LatLng } from "./origins";
import type { Leg } from "./schedule";

// Driving route between points via the public OSRM server (free, no key).
// Times are free-flow: no traffic. Chokepoint traffic is added by the schedule (lib/traffic.ts).

export type Route = { legs: Leg[]; line: [number, number][] }; // line is [lat, lng] points

const OSRM = "https://router.project-osrm.org/route/v1/driving";

export async function fetchRoute(points: LatLng[], signal?: AbortSignal): Promise<Route> {
  const coords = points.map((p) => `${p.lng},${p.lat}`).join(";");
  const res = await fetch(`${OSRM}/${coords}?overview=full&geometries=geojson`, { signal });
  if (!res.ok) throw new Error(`OSRM ${res.status}`);
  const data = await res.json();
  if (data.code !== "Ok" || !data.routes?.[0]) throw new Error(`OSRM ${data.code}`);
  const route = data.routes[0];
  const line: [number, number][] = route.geometry.coordinates.map(([lng, lat]: [number, number]) => [lat, lng]);
  const stops: [number, number][] = data.waypoints.map((w: { location: [number, number] }) => [w.location[1], w.location[0]]);
  const cuts = splitAt(line, stops);
  return {
    legs: route.legs.map((l: { duration: number; distance: number }, i: number) => ({
      minutes: l.duration / 60,
      km: l.distance / 1000,
      line: line.slice(cuts[i], cuts[i + 1] + 1),
    })),
    line,
  };
}

/** Index in `line` nearest each stop, in order along the line, so line[cuts[i]..cuts[i+1]] is leg i. */
function splitAt(line: [number, number][], stops: [number, number][]): number[] {
  const cuts = [0];
  let from = 0;
  for (const [lat, lng] of stops.slice(1, -1)) {
    let best = from;
    let bestD = Infinity;
    for (let i = from; i < line.length; i++) {
      const d = (line[i][0] - lat) ** 2 + (line[i][1] - lng) ** 2;
      if (d < bestD) [best, bestD] = [i, d];
    }
    cuts.push(best);
    from = best;
  }
  cuts.push(line.length - 1);
  return cuts;
}
