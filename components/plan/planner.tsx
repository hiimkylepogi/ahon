"use client";

// The trip planner. Browser-only (loaded with ssr: false from planner-loader.tsx), so it can
// read localStorage and the URL during its first render without hydration mismatches.
import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import { useI18n } from "@/components/i18n-provider";
import { matchesSearch } from "@/lib/filters";
import { places as allPlaces, hasBusyData, type PlaceType } from "@/lib/places";
import { fetchRoute, type Route } from "@/lib/route";
import { sampleTrips } from "@/lib/sample-trips";
import {
  buildSchedule,
  clampStay,
  estimateLeg,
  formatDuration,
  formatMinutes,
  toMinutes,
  TRIP_DAYS,
  type TripDay,
} from "@/lib/schedule";
import { PlacePicker } from "./place-picker";
import { StopList } from "./stop-list";

const TripMap = dynamic(() => import("./trip-map"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-mist" />,
});

type Trip = { stops: string[]; stays: Record<string, number>; day: TripDay; start: string; from: string; with: string };

const STORAGE_KEY = "ahon:trip:v1";
const PICKER_LIMIT = 25;
const DEFAULT_TRIP: Trip = { stops: [], stays: {}, day: "sabado", start: "08:00", from: "manila", with: "barkada" };
const byId = new Map(allPlaces.map((p) => [p.id, p]));
const isDay = (d: unknown): d is TripDay => TRIP_DAYS.some((day) => day === d);

/** Keep only sane numbers from a saved trip's stays. */
function cleanStays(raw: unknown): Record<string, number> {
  if (!raw || typeof raw !== "object") return {};
  return Object.fromEntries(
    Object.entries(raw).filter(([, v]) => typeof v === "number" && Number.isFinite(v)).map(([id, v]) => [id, clampStay(v)]),
  );
}

/** Saved trip, then URL on top: ?trip=<sample id>, ?add=<place id>, and the home page's ?from=&day=&with=. */
function initialTrip(): Trip {
  let trip = DEFAULT_TRIP;
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    if (saved && Array.isArray(saved.stops)) trip = { ...DEFAULT_TRIP, ...saved, stays: cleanStays(saved.stays) };
  } catch {
    // ignore a corrupt or blocked localStorage
  }
  const q = new URLSearchParams(window.location.search);
  const sample = sampleTrips.find((t) => t.id === q.get("trip"));
  if (sample) trip = { ...trip, stops: sample.stops };
  const add = q.get("add");
  if (add && !trip.stops.includes(add)) trip = { ...trip, stops: [...trip.stops, add] };
  const day = q.get("day");
  if (isDay(day)) trip = { ...trip, day };
  trip = { ...trip, from: q.get("from") ?? trip.from, with: q.get("with") ?? trip.with };
  // drop stops that no longer exist in the data
  return { ...trip, stops: trip.stops.filter((id) => byId.has(id)) };
}

export default function Planner() {
  const { t } = useI18n();
  const [trip, setTrip] = useState(initialTrip);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [routeResult, setRouteResult] = useState<{ key: string; route: Route | null } | null>(null);
  const routeCache = useRef(new Map<string, Route>());
  const [pickType, setPickType] = useState<PlaceType | null>(null);
  const [pickQuery, setPickQuery] = useState("");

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

  // The URL only seeds the trip; clear it so a refresh doesn't undo your edits.
  useEffect(() => {
    if (window.location.search) window.history.replaceState(null, "", window.location.pathname);
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trip));
  }, [trip]);

  // Road route for the current order (cached, so dragging back and forth doesn't refetch).
  useEffect(() => {
    if (stops.length < 2) return;
    const cached = routeCache.current.get(routeKey);
    const ac = new AbortController();
    (cached ? Promise.resolve(cached) : fetchRoute(stops, ac.signal))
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
  const legs = stops.slice(1).map((s, i) => current?.route?.legs[i] ?? estimateLeg(stops[i], s));
  const schedule = buildSchedule(stops, legs, toMinutes(trip.start), trip.day, trip.stays);
  const driveMinutes = legs.reduce((sum, l) => sum + l.minutes, 0);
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
        <div className="flex flex-wrap items-end gap-3">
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
          <Field label={t.plan.arrival}>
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

        {/* Timeline */}
        <section aria-labelledby="timeline-heading">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="timeline-heading" className="font-serif text-2xl font-semibold">
              {t.plan.timeline}
            </h2>
            {stops.length > 0 && (
              <p className="text-sm text-moss" aria-live="polite">
                {t.plan.stops(stops.length)} · {formatMinutes(schedule[0].arrive)}–{formatMinutes(schedule.at(-1)!.leave)}
                {stops.length > 1 && ` · ${t.plan.drive(formatDuration(driveMinutes))}`}
                {routeLoading && ` · ${t.plan.loadingRoute}`}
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
