"use client";

// Leaflet touches `window`, so this file is only loaded in the browser (see explorer.tsx).
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect } from "react";
import { MapContainer, Marker, TileLayer, Tooltip, useMap } from "react-leaflet";
import type { Place } from "@/lib/places";

const TAGAYTAY: L.LatLngTuple = [14.115, 120.962];

const pin = (n: number, active: boolean) =>
  L.divIcon({
    className: "",
    html: `<span class="ahon-pin${active ? " is-active" : ""}"><b>${n}</b></span>`,
    iconSize: [30, 30],
    iconAnchor: [15, 30],
    tooltipAnchor: [0, -30],
  });

/** Zooms the map to show every listed place whenever the list changes. */
function FitToPlaces({ places }: { places: Place[] }) {
  const map = useMap();
  const key = places.map((p) => p.id).join();
  useEffect(() => {
    if (!places.length) return;
    if (places.length === 1) {
      map.flyTo([places[0].coords.lat, places[0].coords.lng], 15, { duration: 0.6 });
    } else {
      map.flyToBounds(L.latLngBounds(places.map((p) => [p.coords.lat, p.coords.lng])), { padding: [48, 48], maxZoom: 15, duration: 0.6 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- refit only when the set of places changes
  }, [key, map]);
  return null;
}

export default function PlaceMap({
  places,
  activeId,
  onHover,
  onSelect,
}: {
  places: Place[];
  activeId: string | null;
  onHover: (id: string | null) => void;
  onSelect: (id: string) => void;
}) {
  return (
    <MapContainer center={TAGAYTAY} zoom={13} scrollWheelZoom={false} className="h-full w-full">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <FitToPlaces places={places} />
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
    </MapContainer>
  );
}
