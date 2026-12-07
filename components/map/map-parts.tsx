"use client";

// Shared Leaflet pieces for the Explore and Planner maps. Browser-only: import from
// modules that are loaded with next/dynamic and ssr: false.
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useState, type ReactNode } from "react";
import { MapContainer, TileLayer, useMap } from "react-leaflet";

export const TAGAYTAY: L.LatLngTuple = [14.115, 120.962];

/** Numbered teardrop pin (styled in globals.css). */
export const pin = (n: number, active: boolean) =>
  L.divIcon({
    className: "",
    html: `<span class="ahon-pin${active ? " is-active" : ""}"><b>${n}</b></span>`,
    iconSize: [30, 30],
    iconAnchor: [15, 30],
    tooltipAnchor: [0, -30],
    popupAnchor: [0, -30],
  });

/** The trip's starting point: an ink ring, so it reads as "you start here", not as a stop. */
export const startIcon = () =>
  L.divIcon({ className: "", html: `<span class="ahon-start"></span>`, iconSize: [20, 20], iconAnchor: [10, 10], tooltipAnchor: [0, -10] });

/** A traffic chokepoint the trip drives through while it's slow. */
export const trafficIcon = () =>
  L.divIcon({ className: "", html: `<span class="ahon-traffic">!</span>`, iconSize: [20, 20], iconAnchor: [10, 10], tooltipAnchor: [0, -10] });

/** Small dot for places that are not (yet) part of something, e.g. not in the trip. */
export const dot = () =>
  L.divIcon({ className: "", html: `<span class="ahon-dot"></span>`, iconSize: [14, 14], iconAnchor: [7, 7], popupAnchor: [0, -8] });

/** ATM / bank marker: a small peso tag, distinct from place pins. */
export const atmIcon = () =>
  L.divIcon({ className: "", html: `<span class="ahon-atm">₱</span>`, iconSize: [22, 22], iconAnchor: [11, 11], tooltipAnchor: [0, -11] });

/** Zooms to show every point whenever the set of points changes. */
export function FitToPoints({ points }: { points: [number, number][] }) {
  const map = useMap();
  const key = points.map((p) => p.join()).join(";");
  useEffect(() => {
    if (!points.length) return;
    if (points.length === 1) map.flyTo(points[0], 15, { duration: 0.6 });
    else map.flyToBounds(L.latLngBounds(points), { padding: [48, 48], maxZoom: 15, duration: 0.6 });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- refit only when the points change
  }, [key, map]);
  return null;
}

export function BaseMap({ children }: { children: ReactNode }) {
  // Next keeps pages you've left alive but hidden (React <Activity>), and hiding runs effect cleanups:
  // react-leaflet's cleanup destroys the Leaflet map but keeps holding it, so coming back showed a dead
  // map and leaving again crashed the page ("Map container is being reused by another instance").
  // A new key after every cleanup gives the map a fresh container each time the page is shown again.
  const [instance, setInstance] = useState(0);
  useEffect(() => () => setInstance((n) => n + 1), []);
  return (
    <MapContainer key={instance} center={TAGAYTAY} zoom={13} scrollWheelZoom={false} className="h-full w-full">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {children}
    </MapContainer>
  );
}
