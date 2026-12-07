"use client";

// Leaflet touches `window`, so this file is only loaded in the browser (see explorer.tsx).
import { Marker, Tooltip } from "react-leaflet";
import { useI18n } from "@/components/i18n-provider";
import { atmIcon, BaseMap, FitToPoints, pin } from "@/components/map/map-parts";
import type { Atm } from "@/lib/atms";
import type { Place } from "@/lib/places";

export default function PlaceMap({
  places,
  atms,
  activeId,
  onHover,
  onSelect,
}: {
  places: Place[];
  atms: Atm[];
  activeId: string | null;
  onHover: (id: string | null) => void;
  onSelect: (id: string) => void;
}) {
  const { t } = useI18n();
  return (
    <BaseMap>
      <FitToPoints points={places.map((p) => [p.coords.lat, p.coords.lng])} />
      {atms.map((a) => (
        <Marker key={a.id} position={[a.coords.lat, a.coords.lng]} icon={atmIcon()} title={a.name}>
          <Tooltip direction="top">
            {a.name} {a.kind === "bank" ? t.explore.bank : t.explore.atm}
          </Tooltip>
        </Marker>
      ))}
      {places.map((p, i) => (
        <Marker
          key={p.id}
          position={[p.coords.lat, p.coords.lng]}
          icon={pin(i + 1, p.id === activeId)}
          zIndexOffset={p.id === activeId ? 1000 : 0}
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
