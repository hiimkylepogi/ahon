import type { Place, TimeWindow } from "./places";
import { formatTime } from "./time";

// Builds a day timeline from ordered stops: arrival and leave times, plus warnings
// when a stop lands in its busy hours or outside opening hours.

export type TripDay = "sabado" | "linggo" | "weekday";
export const TRIP_DAYS: { id: TripDay; label: string }[] = [
  { id: "sabado", label: "Sabado" },
  { id: "linggo", label: "Linggo" },
  { id: "weekday", label: "Weekday" },
];
export const isWeekend = (d: TripDay) => d !== "weekday";

/** Drive between two stops. `estimated` means routing failed and this is a straight-line guess. */
export type Leg = { minutes: number; km: number; estimated?: boolean };

export type Warning = { kind: "busy" | "closed"; text: string };

export type ScheduledStop = {
  place: Place;
  arrive: number; // minutes after midnight
  leave: number;
  legBefore?: Leg; // drive from the previous stop
  warnings: Warning[];
};

export const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

export const minutesToHHMM = (min: number) =>
  `${String(Math.floor(min / 60) % 24).padStart(2, "0")}:${String(Math.round(min) % 60).padStart(2, "0")}`;

export const formatMinutes = (min: number) => formatTime(minutesToHHMM(min));

/** "1h 5m", "40 mins" */
export const formatDuration = (min: number) => {
  const m = Math.round(min);
  return m < 60 ? `${m} mins` : `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}m` : ""}`;
};

const overlaps = (a0: number, a1: number, w: TimeWindow) => a0 < toMinutes(w.to) && a1 > toMinutes(w.from);

function warningsFor(place: Place, arrive: number, leave: number, day: TripDay): Warning[] {
  const out: Warning[] = [];
  const open = toMinutes(place.hours.from);
  const close = toMinutes(place.hours.to);
  if (arrive < open) out.push({ kind: "closed", text: `Sarado pa pagdating mo. Bukas ng ${formatTime(place.hours.from)}.` });
  else if (arrive >= close) out.push({ kind: "closed", text: `Sarado na pagdating mo. Hanggang ${formatTime(place.hours.to)} lang.` });
  else if (leave > close) out.push({ kind: "closed", text: `Magsasara ng ${formatTime(place.hours.to)}, bitin ang oras mo dito.` });

  const windows = isWeekend(day) ? place.busy.weekend : place.busy.weekday;
  for (const w of windows) {
    if (overlaps(arrive, leave, w)) {
      out.push({
        kind: "busy",
        text: `Siksikan dito ${formatTime(w.from)}–${formatTime(w.to)} tuwing ${isWeekend(day) ? "weekend" : "weekday"}.`,
      });
    }
  }
  return out;
}

export function buildSchedule(stops: Place[], legs: (Leg | undefined)[], start: number, day: TripDay): ScheduledStop[] {
  const out: ScheduledStop[] = [];
  let clock = start;
  stops.forEach((place, i) => {
    const legBefore = i > 0 ? legs[i - 1] : undefined;
    if (legBefore) clock += legBefore.minutes;
    const arrive = clock;
    const leave = arrive + place.stayMinutes;
    out.push({ place, arrive, leave, legBefore, warnings: warningsFor(place, arrive, leave, day) });
    clock = leave;
  });
  return out;
}

/** Fallback when routing is unavailable: straight-line distance, padded for winding roads, at ~25 km/h. */
export function estimateLeg(a: Place, b: Place): Leg {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.coords.lat - a.coords.lat);
  const dLng = toRad(b.coords.lng - a.coords.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.coords.lat)) * Math.cos(toRad(b.coords.lat)) * Math.sin(dLng / 2) ** 2;
  const km = 2 * R * Math.asin(Math.sqrt(h)) * 1.4;
  return { km, minutes: Math.max(5, (km / 25) * 60), estimated: true };
}
