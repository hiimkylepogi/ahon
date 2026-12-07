"use client";

// The trip planner. Browser-only (loaded with ssr: false from planner-loader.tsx), so it can
// read localStorage during its first render without hydration mismatches.
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useI18n } from "@/components/i18n-provider";
import { matchesSearch } from "@/lib/filters";
import {
  distanceKm,
  FAR_KM,
  isOrigin,
  isPreset,
  locateMe,
  ORIGIN_IDS,
  PRESET_ORIGINS,
  roundCoords,
  type LatLng,
  type OriginId,
} from "@/lib/origins";
import { places as allPlaces, hasBusyData, type PlaceType } from "@/lib/places";
import { fetchRoute, type Route } from "@/lib/route";
import { sampleTrips } from "@/lib/sample-trips";
import {
  buildSchedule,
  clampStay,
  estimateLeg,
  formatDuration,
  formatMinutes,
  legTime,
  toMinutes,
  withTraffic,
  TRIP_DAYS,
  type TripDay,
} from "@/lib/schedule";
import { PlacePicker } from "./place-picker";
import { LegLine, StopList } from "./stop-list";
import type { MapOrigin } from "./trip-map";

const TripMap = dynamic(() => import("./trip-map"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-mist" />,
});

/** `start` is when you leave `from`; with from = "tagaytay" it's when you arrive at the first stop.
 *  `here` is the visitor's own location (rounded), kept only in this browser. */
type Trip = {
  stops: string[];
  stays: Record<string, number>;
  day: TripDay;
  start: string;
  from: OriginId;
  here?: LatLng;
  with: string;
};
type LocateState = "idle" | "locating" | "denied" | "failed";

const STORAGE_KEY = "ahon:trip:v1";
const PICKER_LIMIT = 25;
const DEFAULT_TRIP: Trip = { stops: [], stays: {}, day: "sabado", start: "07:00", from: "manila", with: "barkada" };
const byId = new Map(allPlaces.map((p) => [p.id, p]));
const legCache = new Map<string, Route>(); // drive in / drive home routes, by "from>to" key

/** Road route between two points, cached by `key` (empty key = don't route).
 *  undefined while loading, null when routing failed. */
function useLegRoute(key: string, a: LatLng | null, b: LatLng | null): Route | null | undefined {
  const [result, setResult] = useState<{ key: string; route: Route | null } | null>(null);
  useEffect(() => {
    if (!key || !a || !b) return;
    const cached = legCache.get(key);
    const ac = new AbortController();
    (cached ? Promise.resolve(cached) : fetchRoute([a, b], ac.signal))
      .then((route) => {
        legCache.set(key, route);
        setResult({ key, route });
      })
      .catch(() => {
        if (!ac.signal.aborted) setResult({ key, route: null });
      });
    return () => ac.abort();
  }, [key, a, b]);
  return result?.key === key ? result.route : undefined;
}
const isDay = (d: unknown): d is TripDay => TRIP_DAYS.some((day) => day === d);

/** Keep only sane numbers from a saved trip's stays. */
function cleanStays(raw: unknown): Record<string, number> {
  if (!raw || typeof raw !== "object") return {};
  return Object.fromEntries(
    Object.entries(raw).filter(([, v]) => typeof v === "number" && Number.isFinite(v)).map(([id, v]) => [id, clampStay(v)]),
  );
}

function cleanPoint(raw: unknown): LatLng | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const { lat, lng } = raw as Record<string, unknown>;
  if (typeof lat !== "number" || typeof lng !== "number" || Math.abs(lat) > 90 || Math.abs(lng) > 180) return undefined;
  return roundCoords({ lat, lng });
}

/** The trip saved in this browser, or a new one. */
function savedTrip(): Trip {
  let trip = DEFAULT_TRIP;
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    if (saved && Array.isArray(saved.stops))
      trip = {
        ...DEFAULT_TRIP,
        ...saved,
        stays: cleanStays(saved.stays),
        from: isOrigin(saved.from) ? saved.from : DEFAULT_TRIP.from,
        here: cleanPoint(saved.here),
      };
  } catch {
    // ignore a corrupt or blocked localStorage
  }
  return trip;
}

/** A link into the planner, on top of the trip: ?trip=<sample id>, ?add=<place id>, and the home page's ?from=&day=&with=. */
function applyLink(trip: Trip, q: URLSearchParams): Trip {
  const sample = sampleTrips.find((t) => t.id === q.get("trip"));
  if (sample) trip = { ...trip, stops: sample.stops };
  const add = q.get("add");
  if (add && !trip.stops.includes(add)) trip = { ...trip, stops: [...trip.stops, add] };
  const day = q.get("day");
  if (isDay(day)) trip = { ...trip, day };
  const from = q.get("from");
  if (isOrigin(from)) trip = { ...trip, from };
  trip = { ...trip, with: q.get("with") ?? trip.with };
  // drop stops that no longer exist in the data
  return { ...trip, stops: trip.stops.filter((id) => byId.has(id)) };
}

export default function Planner() {
  const { t } = useI18n();
  // Read the link from the router, not window.location: on an in-site link (a sample trip card) the
  // planner renders before the address bar changes, so window.location still has the old page's URL.
  const link = useSearchParams().toString();
  const [trip, setTrip] = useState(() => applyLink(savedTrip(), new URLSearchParams(link)));
  // Next keeps the planner alive after you leave it, so a later link lands on the same planner: apply it too.
  const [seenLink, setSeenLink] = useState(link);
  if (link !== seenLink) {
    setSeenLink(link);
    if (link) setTrip((t) => applyLink(t, new URLSearchParams(link)));
  }
  const [activeId, setActiveId] = useState<string | null>(null);
  const [routeResult, setRouteResult] = useState<{ key: string; route: Route | null } | null>(null);
  const routeCache = useRef(new Map<string, Route>());
  const [pickType, setPickType] = useState<PlaceType | null>(null);
  const [pickQuery, setPickQuery] = useState("");
  // Came from the home page with "My location" and no saved spot yet: ask right away (they picked it).
  const [locate, setLocate] = useState<LocateState>(() => (trip.from === "here" && !trip.here ? "locating" : "idle"));

  const stops = useMemo(() => trip.stops.map((id) => byId.get(id)!), [trip.stops]);
  // Places you can still add, matching the picker's search and type. Places with busy hours first.
  const candidates = useMemo(
    () =>
      allPlaces
        .filter((p) => !trip.stops.includes(p.id) && (!pickType || p.type === pickType) && matchesSearch(p, pickQuery))
        .sort((a, b) => Number(hasBusyData(b)) - Number(hasBusyData(a))),
    [trip.stops, pickType, pickQuery],
  );
  const picks = candidates.slice(0, PICKER_LIMIT); // listed, and shown as dots on the map
  const routeKey = trip.stops.join(",");

  // Where the day starts (and ends): the drive from there to the first stop, and from the last stop back home.
  const origin: LatLng | null =
    trip.from === "here" ? (trip.here ?? null) : isPreset(trip.from) ? PRESET_ORIGINS[trip.from] : null;
  const originLabel = trip.from === "here" ? t.plan.yourLocation : t.origins[trip.from];
  const first = stops[0];
  const far = !!(origin && first && distanceKm(origin, first.coords) > FAR_KM); // don't ask the router to cross the sea
  const last = stops.at(-1);
  const approachKey = origin && first && !far ? `${origin.lat},${origin.lng}>${first.id}` : "";
  const homeKey = origin && last && !far ? `${last.id}>${origin.lat},${origin.lng}` : "";
  const approachRoute = useLegRoute(approachKey, origin, first?.coords ?? null);
  const homeRoute = useLegRoute(homeKey, last?.coords ?? null, origin);

  /** Ask the browser where we are. On failure, fall back to `fallback` unless an earlier location is saved. */
  const requestLocation = (fallback: OriginId) =>
    locateMe().then(
      (here) => {
        setLocate("idle");
        setTrip((t) => ({ ...t, from: "here", here }));
      },
      (code) => {
        setLocate(code === 1 ? "denied" : "failed");
        setTrip((t) => (t.here ? t : { ...t, from: fallback === "here" ? DEFAULT_TRIP.from : fallback }));
      },
    );
  const pickOrigin = (from: OriginId) => {
    if (from === "here" && !trip.here) {
      setLocate("locating");
      requestLocation(trip.from);
    } else setLocate("idle");
    update({ from });
  };
  const relocate = () => {
    setLocate("locating");
    requestLocation(DEFAULT_TRIP.from);
  };

  // The URL only seeds the trip; clear it so a refresh doesn't undo your edits.
  useEffect(() => {
    if (link) window.history.replaceState(null, "", window.location.pathname);
  }, [link]);

  useEffect(() => {
    if (locate === "locating" && trip.from === "here" && !trip.here) requestLocation(DEFAULT_TRIP.from);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, on load
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trip));
  }, [trip]);

  // Road route for the current order (cached, so dragging back and forth doesn't refetch).
  useEffect(() => {
    if (stops.length < 2) return;
    const cached = routeCache.current.get(routeKey);
    const ac = new AbortController();
    (cached
      ? Promise.resolve(cached)
      : fetchRoute(
          stops.map((p) => p.coords),
          ac.signal,
        )
    )
      .then((route) => {
        routeCache.current.set(routeKey, route);
        setRouteResult({ key: routeKey, route });
      })
      .catch(() => {
        if (!ac.signal.aborted) setRouteResult({ key: routeKey, route: null });
      });
    return () => ac.abort();
  }, [routeKey, stops]);

  const current = routeResult?.key === routeKey ? routeResult : null;
  const routeLoading = stops.length > 1 && !current;
  const legs = stops.slice(1).map((s, i) => current?.route?.legs[i] ?? estimateLeg(stops[i].coords, s.coords));
  const approach = origin && first ? (approachRoute?.legs[0] ?? estimateLeg(origin, first.coords)) : undefined;
  const homeRaw = origin && last ? (homeRoute?.legs[0] ?? estimateLeg(last.coords, origin)) : undefined;
  const legsLoading = (!!approachKey && approachRoute === undefined) || (!!homeKey && homeRoute === undefined);
  const schedule = buildSchedule(stops, legs, toMinutes(trip.start), trip.day, trip.stays, approach);
  // The schedule adds chokepoint traffic to every drive from the time you set off; the drive home is added here.
  const driveIn = origin ? schedule[0]?.legBefore : undefined;
  const homeLeg = homeRaw && schedule.length ? withTraffic(homeRaw, schedule.at(-1)!.leave, trip.day, "out") : undefined;
  const homeAt = homeLeg ? schedule.at(-1)!.leave + legTime(homeLeg) : null;
  const nearby = !!approach && approach.km < 25; // a few minutes across town: no traffic note, keep the start in view
  const slowSpots = [...schedule.flatMap((s) => s.legBefore?.traffic ?? []), ...(homeLeg?.traffic ?? [])];
  const mapOrigin: MapOrigin | null = origin
    ? {
        point: origin,
        label: t.plan.leaveFrom(originLabel),
        line: approachRoute?.line ?? null,
        homeLine: homeRoute?.line ?? null,
        nearby,
      }
    : null;
  const driveMinutes = schedule.slice(1).reduce((sum, s) => sum + (s.legBefore ? legTime(s.legBefore) : 0), 0);
  const warnings = schedule.reduce((n, s) => n + s.warnings.length, 0);

  const update = (patch: Partial<Trip>) => setTrip((t) => ({ ...t, ...patch }));
  const addStop = (id: string) => setTrip((t) => (t.stops.includes(id) ? t : { ...t, stops: [...t.stops, id] }));
  const removeStop = (id: string) =>
    setTrip((t) => {
      const { [id]: _removed, ...stays } = t.stays; // eslint-disable-line @typescript-eslint/no-unused-vars
      return { ...t, stops: t.stops.filter((s) => s !== id), stays };
    });
  // minutes = null goes back to the place's default stay
  const setStay = (id: string, minutes: number | null) =>
    setTrip((t) => {
      const { [id]: _old, ...stays } = t.stays; // eslint-disable-line @typescript-eslint/no-unused-vars
      return { ...t, stays: minutes === null ? stays : { ...stays, [id]: clampStay(minutes) } };
    });
  const select = (id: string) => {
    setActiveId(id);
    document.getElementById(`stop-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="order-2 space-y-8 lg:order-1">
        {/* Trip settings */}
        <div>
          <div className="flex flex-wrap items-end gap-3">
            <Field label={t.plan.from}>
              <select
                name="from"
                value={trip.from}
                onChange={(e) => pickOrigin(e.target.value as OriginId)}
                className="w-full cursor-pointer bg-transparent text-sm font-medium outline-none"
              >
                {ORIGIN_IDS.map((o) => (
                  <option key={o} value={o}>
                    {t.origins[o]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label={t.plan.day}>
              <select
                name="day"
                value={trip.day}
                onChange={(e) => update({ day: e.target.value as TripDay })}
                className="w-full cursor-pointer bg-transparent text-sm font-medium outline-none"
              >
                {TRIP_DAYS.map((d) => (
                  <option key={d} value={d}>
                    {t.days[d]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label={trip.from === "tagaytay" ? t.plan.arrival : t.plan.departure}>
              <input
                type="time"
                name="start"
                value={trip.start}
                step={900}
                onChange={(e) => e.target.value && update({ start: e.target.value })}
                className="w-full bg-transparent text-sm font-medium outline-none"
              />
            </Field>
            {stops.length > 0 && (
              <button
                type="button"
                onClick={() => update({ stops: [], stays: {} })}
                className="ml-auto rounded-full px-4 py-2 text-sm text-moss underline-offset-4 hover:text-ink hover:underline"
              >
                {t.plan.clear}
              </button>
            )}
          </div>
          {trip.from === "here" && (
            <p className="mt-2 text-xs text-moss" aria-live="polite">
              {locate === "locating" ? (
                t.plan.locating
              ) : (
                <>
                  {t.plan.locatePrivacy}{" "}
                  <button type="button" onClick={relocate} className="underline underline-offset-2 hover:text-ink">
                    {t.plan.relocate}
                  </button>
                </>
              )}
            </p>
          )}
          {(locate === "denied" || locate === "failed") && (
            <p role="alert" className="mt-2 text-xs text-busy">
              {locate === "denied" ? t.plan.locateDenied : t.plan.locateFailed}
            </p>
          )}
        </div>

        {/* Timeline */}
        <section aria-labelledby="timeline-heading">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="timeline-heading" className="font-serif text-2xl font-semibold">
              {t.plan.timeline}
            </h2>
            {stops.length > 0 && (
              <p className="text-sm text-moss" aria-live="polite">
                {t.plan.stops(stops.length)} · {formatMinutes(schedule[0].arrive)}–{formatMinutes(schedule.at(-1)!.leave)}
                {driveIn && ` · ${t.plan.driveIn(formatDuration(legTime(driveIn)))}`}
                {stops.length > 1 && ` · ${t.plan.drive(formatDuration(driveMinutes))}`}
                {homeAt !== null && ` · ${t.plan.homeBy(formatMinutes(homeAt))}`}
                {(routeLoading || legsLoading) && ` · ${t.plan.loadingRoute}`}
              </p>
            )}
          </div>

          {warnings > 0 && (
            <p className="mt-3 rounded-xl bg-busy/10 px-4 py-2.5 text-sm text-busy">
              {t.plan.warnings(warnings)}
            </p>
          )}
          {current && !current.route && stops.length > 1 && (
            <p className="mt-3 text-xs text-moss">{t.plan.routeFailed}</p>
          )}

          <div className="mt-4">
            {origin && approach && (
              <div className="flex gap-3">
                <p className="w-[4.5rem] shrink-0 pt-0.5 text-right text-sm font-semibold tabular-nums">
                  {formatMinutes(toMinutes(trip.start))}
                </p>
                <div className="min-w-0 flex-1 pl-3">
                  <p className="flex items-center gap-2 font-medium">
                    <span aria-hidden className="h-3 w-3 shrink-0 rounded-full border-2 border-white bg-ink ring-2 ring-ink" />
                    {t.plan.leaveFrom(originLabel)}
                  </p>
                  {/* the traffic note only matters for the long drive up, not a few minutes across town */}
                  {far ? (
                    <p className="mt-0.5 text-xs text-moss">{t.plan.far}</p>
                  ) : (
                    !nearby && !driveIn?.traffic?.length && <p className="mt-0.5 text-xs text-moss">{t.plan.noKnownTraffic}</p>
                  )}
                </div>
              </div>
            )}
            {stops.length ? (
              <StopList
                schedule={schedule}
                activeId={activeId}
                onHover={setActiveId}
                onReorder={(ids) => update({ stops: ids })}
                onRemove={removeStop}
                onStay={setStay}
              />
            ) : (
              <EmptyTrip onPick={(ids) => update({ stops: ids })} />
            )}
            {homeLeg && homeAt !== null && (
              <>
                <LegLine leg={homeLeg} />
                <div className="flex gap-3">
                  <p className="w-[4.5rem] shrink-0 pt-0.5 text-right text-sm font-semibold tabular-nums">{formatMinutes(homeAt)}</p>
                  <div className="min-w-0 flex-1 pl-3">
                    <p className="flex items-center gap-2 font-medium">
                      <span aria-hidden className="h-3 w-3 shrink-0 rounded-full border-2 border-white bg-ink ring-2 ring-ink" />
                      {t.plan.backTo(originLabel)}
                    </p>
                    {!far && !nearby && !homeLeg.traffic?.length && <p className="mt-0.5 text-xs text-moss">{t.plan.noKnownTraffic}</p>}
                  </div>
                </div>
              </>
            )}
          </div>
        </section>

        {/* Add places */}
        <section aria-labelledby="add-heading">
          <h2 id="add-heading" className="font-serif text-2xl font-semibold">
            {t.plan.addTitle}
          </h2>
          <div className="mt-4">
            <PlacePicker
              shown={picks}
              total={candidates.length}
              type={pickType}
              query={pickQuery}
              onType={setPickType}
              onQuery={setPickQuery}
              onAdd={addStop}
            />
          </div>
        </section>
      </div>

      <div className="order-1 h-64 overflow-hidden rounded-3xl ring-1 ring-ink/5 lg:sticky lg:top-5 lg:order-2 lg:h-[calc(100dvh-2.5rem)]">
        <TripMap
          stops={stops}
          others={picks}
          origin={mapOrigin}
          slowSpots={slowSpots}
          route={current?.route ?? null}
          activeId={activeId}
          onHover={setActiveId}
          onSelect={select}
          onAdd={addStop}
        />
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block min-w-36 rounded-2xl bg-white px-4 py-2.5 ring-1 ring-ink/10 focus-within:ring-pine">
      <span className="block text-xs text-moss">{label}</span>
      {children}
    </label>
  );
}

function EmptyTrip({ onPick }: { onPick: (stops: string[]) => void }) {
  const { t } = useI18n();
  return (
    <div className="rounded-3xl border border-dashed border-ink/15 px-6 py-10 text-center">
      <p className="font-serif text-xl font-semibold">{t.plan.emptyTitle}</p>
      <p className="mt-2 text-sm text-moss">{t.plan.emptyBody}</p>
      <ul className="mt-5 flex flex-wrap justify-center gap-2">
        {sampleTrips.map((trip) => (
          <li key={trip.id}>
            <button
              type="button"
              onClick={() => onPick(trip.stops)}
              className="rounded-full bg-white px-4 py-2 text-sm ring-1 ring-ink/10 hover:ring-ink/25"
            >
              {t.trips[trip.id].title}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
