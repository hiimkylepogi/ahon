import type { Place } from "./places";
import type { Leg } from "./schedule";

// Driving route between stops via the public OSRM server (free, no key).
// Times are free-flow: no traffic. The timing helper adds traffic on top.

export type Route = { legs: Leg[]; line: [number, number][] }; // line is [lat, lng] points

const OSRM = "https://router.project-osrm.org/route/v1/driving";

export async function fetchRoute(stops: Place[], signal?: AbortSignal): Promise<Route> {
  const coords = stops.map((p) => `${p.coords.lng},${p.coords.lat}`).join(";");
  const res = await fetch(`${OSRM}/${coords}?overview=full&geometries=geojson`, { signal });
  if (!res.ok) throw new Error(`OSRM ${res.status}`);
  const data = await res.json();
  if (data.code !== "Ok" || !data.routes?.[0]) throw new Error(`OSRM ${data.code}`);
  const route = data.routes[0];
  return {
    legs: route.legs.map((l: { duration: number; distance: number }) => ({ minutes: l.duration / 60, km: l.distance / 1000 })),
    line: route.geometry.coordinates.map(([lng, lat]: [number, number]) => [lat, lng]),
  };
}
