// Where the trip starts. Preset areas use one representative point each (labels in lib/i18n.ts),
// "here" is the visitor's own location from the browser, and "tagaytay" means already up there
// (no drive in; the time field is then the arrival time at the first stop).

export type LatLng = { lat: number; lng: number };

export const PRESET_ORIGINS = {
  manila: { lat: 14.5995, lng: 120.9842 }, // Manila city proper
  laguna: { lat: 14.3122, lng: 121.1114 }, // Santa Rosa
  cavite: { lat: 14.4297, lng: 120.9367 }, // Imus
  batangas: { lat: 13.9411, lng: 121.1631 }, // Lipa
} satisfies Record<string, LatLng>;

export type PresetOrigin = keyof typeof PRESET_ORIGINS;
export const ORIGIN_IDS = ["here", ...(Object.keys(PRESET_ORIGINS) as PresetOrigin[]), "tagaytay"] as const;
export type OriginId = (typeof ORIGIN_IDS)[number];

export const isOrigin = (v: unknown): v is OriginId => ORIGIN_IDS.some((id) => id === v);
export const isPreset = (v: OriginId): v is PresetOrigin => v in PRESET_ORIGINS;

/** ~100 m: plenty for a drive time, and the exact spot never leaves the browser. */
export const roundCoords = ({ lat, lng }: LatLng): LatLng => ({
  lat: Math.round(lat * 1000) / 1000,
  lng: Math.round(lng * 1000) / 1000,
});

/** Straight-line distance in km. */
export function distanceKm(a: LatLng, b: LatLng): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Farther than this (straight line) and it's not really a day trip, or not drivable (another island). */
export const FAR_KM = 200;

/** The browser's location, rounded. Rejects with the GeolocationPositionError code (1 denied, 2 unavailable, 3 timeout),
 *  or 0 when the browser has no geolocation. */
export function locateMe(): Promise<LatLng> {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) return reject(0);
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve(roundCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude })),
      (err) => reject(err.code),
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 10 * 60 * 1000 },
    );
  });
}
