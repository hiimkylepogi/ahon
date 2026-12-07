"use client";

// The trip planner. Browser-only (loaded with ssr: false from planner-loader.tsx), so it can
// read localStorage and the URL during its first render without hydration mismatches.
import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import { places as allPlaces } from "@/lib/places";
import { fetchRoute, type Route } from "@/lib/route";
import { sampleTrips } from "@/lib/sample-trips";
import {
  buildSchedule,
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

type Trip = { stops: string[]; day: TripDay; start: string; from: string; with: string };

const STORAGE_KEY = "ahon:trip:v1";
const DEFAULT_TRIP: Trip = { stops: [], day: "sabado", start: "08:00", from: "manila", with: "barkada" };
const byId = new Map(allPlaces.map((p) => [p.id, p]));
const isDay = (d: unknown): d is TripDay => TRIP_DAYS.some((t) => t.id === d);

/** Saved trip, then URL on top: ?trip=<sample id>, ?add=<place id>, and the home page's ?from=&day=&with=. */
function initialTrip(): Trip {
  let trip = DEFAULT_TRIP;
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    if (saved && Array.isArray(saved.stops)) trip = { ...DEFAULT_TRIP, ...saved };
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
  const [trip, setTrip] = useState(initialTrip);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [routeResult, setRouteResult] = useState<{ key: string; route: Route | null } | null>(null);
  const routeCache = useRef(new Map<string, Route>());

  const stops = useMemo(() => trip.stops.map((id) => byId.get(id)!), [trip.stops]);
  const others = useMemo(() => allPlaces.filter((p) => !trip.stops.includes(p.id)), [trip.stops]);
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
  const schedule = buildSchedule(stops, legs, toMinutes(trip.start), trip.day);
  const driveMinutes = legs.reduce((sum, l) => sum + l.minutes, 0);
  const warnings = schedule.reduce((n, s) => n + s.warnings.length, 0);

  const update = (patch: Partial<Trip>) => setTrip((t) => ({ ...t, ...patch }));
  const addStop = (id: string) => setTrip((t) => (t.stops.includes(id) ? t : { ...t, stops: [...t.stops, id] }));
  const removeStop = (id: string) => setTrip((t) => ({ ...t, stops: t.stops.filter((s) => s !== id) }));
  const select = (id: string) => {
    setActiveId(id);
    document.getElementById(`stop-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="order-2 space-y-8 lg:order-1">
        {/* Trip settings */}
        <div className="flex flex-wrap items-end gap-3">
          <Field label="Kailan">
            <select
              value={trip.day}
              onChange={(e) => update({ day: e.target.value as TripDay })}
              className="w-full cursor-pointer bg-transparent text-sm font-medium outline-none"
            >
              {TRIP_DAYS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Dating sa Tagaytay">
            <input
              type="time"
              value={trip.start}
              step={900}
              onChange={(e) => e.target.value && update({ start: e.target.value })}
              className="w-full bg-transparent text-sm font-medium outline-none"
            />
          </Field>
          {stops.length > 0 && (
            <button
              type="button"
              onClick={() => update({ stops: [] })}
              className="ml-auto rounded-full px-4 py-2 text-sm text-moss underline-offset-4 hover:text-ink hover:underline"
            >
              I-clear ang trip
            </button>
          )}
        </div>

        {/* Timeline */}
        <section aria-labelledby="timeline-heading">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="timeline-heading" className="font-serif text-2xl font-semibold">
              Timeline
            </h2>
            {stops.length > 0 && (
              <p className="text-sm text-moss" aria-live="polite">
                {stops.length} stops · {formatMinutes(schedule[0].arrive)}–{formatMinutes(schedule.at(-1)!.leave)}
                {stops.length > 1 && ` · ${formatDuration(driveMinutes)} byahe`}
                {routeLoading && " · kinukuha ang ruta…"}
              </p>
            )}
          </div>

          {warnings > 0 && (
            <p className="mt-3 rounded-xl bg-busy/10 px-4 py-2.5 text-sm text-busy">
              May {warnings} babala sa trip mo. I-drag ang stops para ilipat ang oras.
            </p>
          )}
          {current && !current.route && stops.length > 1 && (
            <p className="mt-3 text-xs text-moss">Hindi makuha ang ruta ngayon, kaya tantya muna ang byahe.</p>
          )}

          <div className="mt-4">
            {stops.length ? (
              <StopList
                schedule={schedule}
                activeId={activeId}
                onHover={setActiveId}
                onReorder={(ids) => update({ stops: ids })}
                onRemove={removeStop}
              />
            ) : (
              <EmptyTrip onPick={(ids) => update({ stops: ids })} />
            )}
          </div>
        </section>

        {/* Add places */}
        <section aria-labelledby="add-heading">
          <h2 id="add-heading" className="font-serif text-2xl font-semibold">
            Magdagdag ng stop
          </h2>
          <div className="mt-4">
            <PlacePicker places={others} onAdd={addStop} />
          </div>
        </section>
      </div>

      <div className="order-1 h-64 overflow-hidden rounded-3xl ring-1 ring-ink/5 lg:sticky lg:top-5 lg:order-2 lg:h-[calc(100dvh-2.5rem)]">
        <TripMap
          stops={stops}
          others={others}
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
  return (
    <div className="rounded-3xl border border-dashed border-ink/15 px-6 py-10 text-center">
      <p className="font-serif text-xl font-semibold">Wala pang stops</p>
      <p className="mt-2 text-sm text-moss">Pumili sa ibaba, sa mapa, o magsimula sa isang sample trip:</p>
      <ul className="mt-5 flex flex-wrap justify-center gap-2">
        {sampleTrips.map((t) => (
          <li key={t.id}>
            <button
              type="button"
              onClick={() => onPick(t.stops)}
              className="rounded-full bg-white px-4 py-2 text-sm ring-1 ring-ink/10 hover:ring-ink/25"
            >
              {t.title}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
