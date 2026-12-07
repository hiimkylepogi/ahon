"use client";

// Browser-only (Leaflet): loaded with next/dynamic from planner.tsx.
import { Marker, Polyline, Popup, Tooltip } from "react-leaflet";
import { useI18n } from "@/components/i18n-provider";
import { BaseMap, dot, FitToPoints, pin, startIcon, trafficIcon } from "@/components/map/map-parts";
import { formatDuration } from "@/lib/schedule";
import { chokepointById, type Delay } from "@/lib/traffic";
import type { LatLng } from "@/lib/origins";
import type { Place } from "@/lib/places";
import type { Route } from "@/lib/route";

/** The starting point. `line` is the road in (null while loading or when routing failed). `nearby`: close enough
 *  to keep in view; a start in Manila would shrink the Tagaytay stops to one dot, so the line just runs off the edge. */
export type MapOrigin = {
  point: LatLng;
  label: string;
  line: [number, number][] | null;
  homeLine: [number, number][] | null; // the drive home from the last stop (road only; no straight-line fallback)
  nearby: boolean;
};

export default function TripMap({
  stops,
  others,
  origin,
  slowSpots,
  route,
  activeId,
  onHover,
  onSelect,
  onAdd,
}: {
  stops: Place[];
  others: Place[];
  origin: MapOrigin | null;
  slowSpots: Delay[]; // chokepoint traffic on this trip's drives
  route: Route | null; // null while loading or when routing failed
  activeId: string | null;
  onHover: (id: string | null) => void;
  onSelect: (id: string) => void;
  onAdd: (id: string) => void;
}) {
  const { t } = useI18n();
  const stopPoints = stops.map((p): [number, number] => [p.coords.lat, p.coords.lng]);
  const originPoint: [number, number] | null = origin ? [origin.point.lat, origin.point.lng] : null;
  const fitTo = stops.length
    ? [...(originPoint && origin?.nearby ? [originPoint] : []), ...stopPoints]
    : others.map((p): [number, number] => [p.coords.lat, p.coords.lng]);

  return (
    <BaseMap>
      <FitToPoints points={fitTo} />

      {/* Road route when we have it; dashed straight lines as a fallback. Separate keys, because
          react-leaflet would otherwise reuse one line and keep the old dash style. */}
      {stops.length > 1 &&
        (route ? (
          <Polyline key="road" positions={route.line} pathOptions={{ color: "#2c4438", weight: 4, opacity: 0.8 }} />
        ) : (
          <Polyline key="straight" positions={stopPoints} pathOptions={{ color: "#5b7263", weight: 3, opacity: 0.7, dashArray: "6 8" }} />
        ))}

      {/* The drive in from the starting point, lighter than the route between stops. */}
      {origin &&
        originPoint &&
        stops.length > 0 &&
        (origin.line ? (
          <Polyline key="in-road" positions={origin.line} pathOptions={{ color: "#5b7263", weight: 4, opacity: 0.6 }} />
        ) : (
          <Polyline
            key="in-straight"
            positions={[originPoint, stopPoints[0]]}
            pathOptions={{ color: "#5b7263", weight: 3, opacity: 0.6, dashArray: "6 8" }}
          />
        ))}
      {origin?.homeLine && stops.length > 0 && (
        <Polyline key="home-road" positions={origin.homeLine} pathOptions={{ color: "#5b7263", weight: 4, opacity: 0.6 }} />
      )}
      {origin && originPoint && (
        <Marker position={originPoint} icon={startIcon()} zIndexOffset={900} title={origin.label}>
          <Tooltip direction="top">{origin.label}</Tooltip>
        </Marker>
      )}

      {/* One marker per slow spot, even when both the drive in and the drive home pass it. */}
      {[...new Map(slowSpots.map((d) => [d.id, d])).values()].map((d) => {
        const p = chokepointById.get(d.id)?.points[0];
        const extra = slowSpots.filter((s) => s.id === d.id).map((s) => `+${formatDuration(s.minutes)}`);
        return (
          p && (
            <Marker key={d.id} position={[p.lat, p.lng]} icon={trafficIcon()} zIndexOffset={800} title={d.name}>
              <Tooltip direction="top">
                {d.name} {extra.join(", ")}
              </Tooltip>
            </Marker>
          )
        );
      })}

      {others.map((p) => (
        <Marker key={p.id} position={[p.coords.lat, p.coords.lng]} icon={dot()} title={p.name}>
          <Popup>
            <p className="font-semibold">{p.name}</p>
            <p className="text-xs text-moss">{t.types[p.type]} · {t.card.stay(p.stayMinutes)}</p>
            <button
              type="button"
              onClick={() => onAdd(p.id)}
              className="mt-2 rounded-full bg-ink px-3 py-1 text-xs font-medium text-white hover:bg-pine"
            >
              {t.plan.addToTrip}
            </button>
          </Popup>
        </Marker>
      ))}

      {stops.map((p, i) => (
        <Marker
          key={p.id}
          position={[p.coords.lat, p.coords.lng]}
          icon={pin(i + 1, p.id === activeId)}
          zIndexOffset={1000 + (p.id === activeId ? 1000 : 0)}
          title={p.name}
          eventHandlers={{
            click: () => onSelect(p.id),
            mouseover: () => onHover(p.id),
            mouseout: () => onHover(null),
          }}
        >
          <Tooltip direction="top">{p.name}</Tooltip>
        </Marker>
      ))}
    </BaseMap>
  );
}
