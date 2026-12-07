import { distanceKm, type LatLng } from "./origins";
import type { Place, TimeWindow } from "./places";
import { trafficOn, type Delay } from "./traffic";
import { formatTime } from "./time";

// Builds a day timeline from ordered stops: arrival and leave times, plus warnings
// when a stop lands in its busy hours or outside opening hours.

export const TRIP_DAYS = ["sabado", "linggo", "weekday"] as const; // labels: lib/i18n.ts
export type TripDay = (typeof TRIP_DAYS)[number];
export const isWeekend = (d: TripDay) => d !== "weekday";

/** One drive. `minutes` is clear-road time; `traffic` the chokepoint delays on top (filled in by the schedule).
 *  `estimated` means routing failed and this is a straight-line guess. `line` is the road, [lat, lng] points. */
export type Leg = { minutes: number; km: number; estimated?: boolean; line?: [number, number][]; traffic?: Delay[] };

/** Clear-road time plus traffic. */
export const legTime = (leg: Leg) => leg.minutes + trafficMinutes(leg);
export const trafficMinutes = (leg: Leg) => (leg.traffic ?? []).reduce((sum, d) => sum + d.minutes, 0);

/** The same drive with its traffic, leaving at `depart`. */
export const withTraffic = (leg: Leg, depart: number, day: TripDay, kind: "in" | "out" | "local"): Leg => ({
  ...leg,
  traffic: leg.line ? trafficOn(leg.line, leg.km, depart, leg.minutes, day, kind) : [],
});

/** What's wrong with a stop's timing. Worded per language by `warning` in lib/i18n.ts. */
export type Warning =
  | { kind: "closed"; reason: "notOpenYet" | "alreadyClosed" | "closesEarly"; at: string }
  | { kind: "busy"; window: TimeWindow; weekend: boolean };

export type ScheduledStop = {
  place: Place;
  stay: number; // minutes at this stop (the user's choice, or the place's default)
  customStay: boolean;
  arrive: number; // minutes after midnight
  leave: number;
  legBefore?: Leg; // drive from the previous stop (first stop: the drive in from the starting point), with its traffic
  warnings: Warning[];
};

export const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

/** Rounds to the minute first, so 15:59.99 shows as 16:00, not 15:00. */
export const minutesToHHMM = (min: number) => {
  const m = Math.round(min);
  return `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};

export const formatMinutes = (min: number) => formatTime(minutesToHHMM(min));

/** "1h 5m", "40 mins" */
export const formatDuration = (min: number) => {
  const m = Math.round(min);
  return m < 60 ? `${m} mins` : `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}m` : ""}`;
};

const overlaps = (a0: number, a1: number, w: TimeWindow) => a0 < toMinutes(w.to) && a1 > toMinutes(w.from);

function warningsFor(place: Place, arrive: number, leave: number, day: TripDay): Warning[] {
  const out: Warning[] = [];
  const { hours } = place;
  if (hours) {
    const open = toMinutes(hours.from);
    const close = toMinutes(hours.to);
    if (arrive < open) out.push({ kind: "closed", reason: "notOpenYet", at: hours.from });
    else if (arrive >= close) out.push({ kind: "closed", reason: "alreadyClosed", at: hours.to });
    else if (leave > close) out.push({ kind: "closed", reason: "closesEarly", at: hours.to });
  }

  const windows = isWeekend(day) ? place.busy.weekend : place.busy.weekday;
  for (const w of windows) {
    if (overlaps(arrive, leave, w)) out.push({ kind: "busy", window: w, weekend: isWeekend(day) });
  }
  return out;
}

/** How long you can set a stay to, in the planner's stepper. */
export const STAY_STEP = 15;
export const STAY_MIN = 15;
export const STAY_MAX = 8 * 60;
export const clampStay = (min: number) => Math.min(STAY_MAX, Math.max(STAY_MIN, Math.round(min / STAY_STEP) * STAY_STEP));

/** `legs[i]` is the drive from stop i to stop i+1 (clear-road; traffic is added here, from the time you set off). `start` is when you leave the starting point and
 *  `approach` the drive from there to the first stop; with no approach, `start` is the first arrival.
 *  `stays`: minutes per place id, chosen by the user. Places not in it use their default stay. */
export function buildSchedule(
  stops: Place[],
  legs: (Leg | undefined)[],
  start: number,
  day: TripDay,
  stays: Record<string, number> = {},
  approach?: Leg,
): ScheduledStop[] {
  const out: ScheduledStop[] = [];
  let clock = start;
  stops.forEach((place, i) => {
    const raw = i > 0 ? legs[i - 1] : approach;
    const legBefore = raw && withTraffic(raw, clock, day, i > 0 ? "local" : "in");
    if (legBefore) clock += legTime(legBefore);
    const arrive = clock;
    const customStay = place.id in stays;
    const stay = customStay ? stays[place.id] : place.stayMinutes;
    const leave = arrive + stay;
    out.push({ place, stay, customStay, arrive, leave, legBefore, warnings: warningsFor(place, arrive, leave, day) });
    clock = leave;
  });
  return out;
}

/** Fallback when routing is unavailable: straight-line distance padded for winding roads,
 *  at ~25 km/h around town and ~45 km/h for longer drives that are mostly highway. */
export function estimateLeg(a: LatLng, b: LatLng): Leg {
  const km = distanceKm(a, b) * 1.4;
  const speed = km > 20 ? 45 : 25;
  return {
    km,
    minutes: Math.max(5, (km / speed) * 60),
    estimated: true,
    line: [
      [a.lat, a.lng],
      [b.lat, b.lng],
    ],
  };
}
