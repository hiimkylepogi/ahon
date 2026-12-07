// ATMs and banks (most banks have an ATM) from OpenStreetMap, for the Explore map layer.
import osm from "@/data/osm/tagaytay.json";

export type Atm = { id: string; name: string; kind: "atm" | "bank"; coords: { lat: number; lng: number } };

export const atms: Atm[] = osm.places
  .filter((p) => p.category === "atm")
  .map((p) => ({ id: p.id, name: p.name, kind: p.kind === "bank" ? "bank" : "atm", coords: { lat: p.lat, lng: p.lng } }));
