/**
 * Pure routing / geocode validation helpers (used by map UI and tests).
 */

export type LatLng = { lat: number; lng: number };

export function parseLatLngPair(latStr: string, lngStr: string): LatLng | null {
  const lat = parseFloat(String(latStr).trim());
  const lng = parseFloat(String(lngStr).trim());
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  return { lat, lng };
}

/** Haversine distance in metres */
export function haversineMeters(a: LatLng, b: LatLng): number {
  const R = 6371000;
  const toR = (d: number) => (d * Math.PI) / 180;
  const dLat = toR(b.lat - a.lat);
  const dLon = toR(b.lng - a.lng);
  const la1 = toR(a.lat);
  const la2 = toR(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(la1) * Math.cos(la2) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function isSameLocation(
  a: LatLng,
  b: LatLng,
  thresholdM = 80
): boolean {
  return haversineMeters(a, b) < thresholdM;
}

export type RouteEndpointValidation =
  | { ok: true }
  | { ok: false; error: string };

export function validateRouteEndpoints(
  source: LatLng,
  destination: LatLng
): RouteEndpointValidation {
  if (isSameLocation(source, destination)) {
    return {
      ok: false,
      error:
        "Source and destination are the same (or too close). Pick two different places.",
    };
  }
  return { ok: true };
}

/** Minimum length for a place-name query before we call geocoding */
export const MIN_GEOCODE_QUERY_LEN = 2;

/**
 * Whether submit should use geocoding for this row.
 * If the user typed a place name, we geocode on submit (not only when "Find" is pressed).
 */
export function shouldGeocodeQuery(query: string): boolean {
  return query.trim().length >= MIN_GEOCODE_QUERY_LEN;
}
