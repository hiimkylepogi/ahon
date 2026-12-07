"use client";

// Browser-only (Leaflet): loaded with next/dynamic from planner.tsx.
import { Marker, Polyline, Popup, Tooltip } from "react-leaflet";
import { useI18n } from "@/components/i18n-provider";
import { BaseMap, dot, FitToPoints, pin } from "@/components/map/map-parts";
import type { Place } from "@/lib/places";
import type { Route } from "@/lib/route";

export default function TripMap({
  stops,
  others,
  route,
  activeId,
  onHover,
  onSelect,
  onAdd,
}: {
  stops: Place[];
  others: Place[];
  route: Route | null; // null while loading or when routing failed
  activeId: string | null;
  onHover: (id: string | null) => void;
  onSelect: (id: string) => void;
  onAdd: (id: string) => void;
}) {
  const { t } = useI18n();
  const stopPoints = stops.map((p): [number, number] => [p.coords.lat, p.coords.lng]);
  const fitTo = stops.length ? stopPoints : others.map((p): [number, number] => [p.coords.lat, p.coords.lng]);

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
