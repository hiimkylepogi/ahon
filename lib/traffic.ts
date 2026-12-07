// Traffic chokepoints: known slow spots on the roads to and around Tagaytay, and when they're slow.
// A drive that passes a chokepoint during one of its slow windows gets the extra minutes added
// on top of the router's clear-road time.
//
// STARTING ESTIMATES, not measured: the spots are well-known bottlenecks, but the windows and
// minutes are rough guesses for Kyle to correct from experience (the table in docs/places.md).
// Points sit on the roads the router actually uses (checked against OSRM routes from each starting point).

import type { LatLng } from "./origins";
import type { TimeWindow } from "./places";
import type { TripDay } from "./schedule";

/** up = the drive in to Tagaytay, down = the drive home, any = every drive (also between stops). */
export type TrafficDir = "up" | "down" | "any";
export type SlowWindow = { days: TripDay[]; dir: TrafficDir; window: TimeWindow; extra: number };
export type Chokepoint = {
  id: string;
  name: string; // road and town, same in both languages
  points: LatLng[]; // spots on the road; a drive passing within HIT_KM of any of them goes through here
  slow: SlowWindow[]; // first match wins, so put the worst windows first
};

const WEEKEND: TripDay[] = ["sabado", "linggo"];
const SUNDAY: TripDay[] = ["linggo"];
const SATURDAY: TripDay[] = ["sabado"];
const WEEKDAY: TripDay[] = ["weekday"];
const w = (from: string, to: string): TimeWindow => ({ from, to });

export const chokepoints: Chokepoint[] = [
  {
    id: "aguinaldo-imus",
    name: "Aguinaldo Hwy, Imus",
    points: [{ lat: 14.4201, lng: 120.9411 }],
    slow: [
      { days: WEEKDAY, dir: "any", window: w("06:30", "09:00"), extra: 10 },
      { days: WEEKDAY, dir: "any", window: w("17:00", "20:00"), extra: 15 },
      { days: SUNDAY, dir: "down", window: w("15:00", "21:00"), extra: 15 },
      { days: SATURDAY, dir: "down", window: w("15:00", "20:00"), extra: 10 },
      { days: WEEKEND, dir: "up", window: w("07:00", "11:00"), extra: 10 },
    ],
  },
  {
    id: "aguinaldo-dasmarinas",
    name: "Aguinaldo Hwy, Dasmariñas",
    points: [
      { lat: 14.33, lng: 120.9394 },
      { lat: 14.3, lng: 120.9545 },
    ],
    slow: [
      { days: WEEKDAY, dir: "any", window: w("06:30", "09:00"), extra: 15 },
      { days: WEEKDAY, dir: "any", window: w("17:00", "20:00"), extra: 20 },
      { days: SUNDAY, dir: "down", window: w("14:00", "21:00"), extra: 25 },
      { days: SATURDAY, dir: "down", window: w("15:00", "20:00"), extra: 15 },
      { days: WEEKEND, dir: "up", window: w("07:00", "11:00"), extra: 20 },
    ],
  },
  {
    id: "aguinaldo-silang",
    name: "Aguinaldo Hwy, Silang",
    points: [{ lat: 14.2241, lng: 120.9688 }],
    slow: [
      { days: WEEKDAY, dir: "any", window: w("07:00", "09:00"), extra: 10 },
      { days: WEEKDAY, dir: "any", window: w("17:00", "19:00"), extra: 10 },
      { days: SUNDAY, dir: "down", window: w("14:00", "20:00"), extra: 20 },
      { days: SATURDAY, dir: "down", window: w("15:00", "20:00"), extra: 10 },
      { days: WEEKEND, dir: "up", window: w("07:00", "11:00"), extra: 15 },
    ],
  },
  {
    id: "starosa-tagaytay-road",
    name: "Sta. Rosa–Tagaytay Rd, Sta. Rosa",
    points: [{ lat: 14.2466, lng: 121.0614 }],
    slow: [
      { days: WEEKDAY, dir: "any", window: w("17:00", "20:00"), extra: 15 },
      { days: SUNDAY, dir: "down", window: w("14:00", "20:00"), extra: 20 },
      { days: SATURDAY, dir: "down", window: w("15:00", "20:00"), extra: 10 },
      { days: WEEKEND, dir: "up", window: w("08:00", "11:00"), extra: 15 },
    ],
  },
  {
    id: "rotonda-olivarez",
    name: "Rotonda / Olivarez, Tagaytay",
    points: [
      { lat: 14.1152, lng: 120.9619 },
      { lat: 14.1175, lng: 120.962 },
    ],
    slow: [
      { days: WEEKEND, dir: "any", window: w("10:00", "19:00"), extra: 10 },
      { days: WEEKDAY, dir: "any", window: w("17:00", "19:00"), extra: 5 },
    ],
  },
  {
    id: "nasugbu-sky-ranch",
    name: "Tagaytay–Nasugbu Hwy, Sky Ranch",
    points: [{ lat: 14.0952, lng: 120.938 }],
    slow: [{ days: WEEKEND, dir: "any", window: w("10:00", "18:00"), extra: 10 }],
  },
];

/** Within this distance of a chokepoint, the drive goes through it. */
const HIT_KM = 0.6;
/** Past this, it's not a day-trip drive and the line is a rough straight guess: no traffic added. */
const MAX_KM = 300;

/** Extra minutes on one drive, at one chokepoint. */
export type Delay = { id: string; name: string; minutes: number; at: number };

/** Which chokepoints a drive passes, how far along (0–1), with a flat-earth projection (fine at this scale). */
function passes(line: [number, number][]): { cp: Chokepoint; along: number }[] {
  if (line.length < 2) return [];
  const kx = 111.32 * Math.cos((line[0][0] * Math.PI) / 180); // km per degree of longitude here
  const ky = 110.57; // km per degree of latitude
  const xy = line.map(([lat, lng]) => [lng * kx, lat * ky]);
  const cum = [0];
  for (let i = 1; i < xy.length; i++) cum.push(cum[i - 1] + Math.hypot(xy[i][0] - xy[i - 1][0], xy[i][1] - xy[i - 1][1]));
  const total = cum.at(-1) || 1;

  const hits: { cp: Chokepoint; along: number }[] = [];
  for (const cp of chokepoints) {
    let best: { d: number; along: number } | null = null;
    for (const p of cp.points) {
      const px = p.lng * kx;
      const py = p.lat * ky;
      for (let i = 1; i < xy.length; i++) {
        const [ax, ay] = xy[i - 1];
        const [bx, by] = xy[i];
        const len2 = (bx - ax) ** 2 + (by - ay) ** 2;
        const t = len2 ? Math.max(0, Math.min(1, ((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / len2)) : 0;
        const d = Math.hypot(ax + t * (bx - ax) - px, ay + t * (by - ay) - py);
        if (!best || d < best.d) best = { d, along: (cum[i - 1] + t * (cum[i] - cum[i - 1])) / total };
      }
    }
    if (best && best.d <= HIT_KM) hits.push({ cp, along: best.along });
  }
  return hits.sort((a, b) => a.along - b.along);
}

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

/** The traffic on one drive: `line` is its road (or a straight guess), leaving at `depart` (minutes after midnight)
 *  and taking `minutes` on clear roads. `kind`: "in" (to Tagaytay), "out" (home) or "local" (between stops). */
export function trafficOn(
  line: [number, number][],
  km: number,
  depart: number,
  minutes: number,
  day: TripDay,
  kind: "in" | "out" | "local",
): Delay[] {
  if (km > MAX_KM) return [];
  const out: Delay[] = [];
  let added = 0;
  for (const { cp, along } of passes(line)) {
    const at = depart + minutes * along + added; // when you reach it, after any traffic before it
    const clock = ((at % 1440) + 1440) % 1440;
    const hit = cp.slow.find(
      (s) =>
        s.days.includes(day) &&
        (s.dir === "any" || (s.dir === "up" && kind === "in") || (s.dir === "down" && kind === "out")) &&
        clock >= toMin(s.window.from) &&
        clock < toMin(s.window.to),
    );
    if (hit) {
      out.push({ id: cp.id, name: cp.name, minutes: hit.extra, at });
      added += hit.extra;
    }
  }
  return out;
}

/** Where a chokepoint is, for the map: its first point. */
export const chokepointById = new Map(chokepoints.map((c) => [c.id, c]));
