import type { LatLng } from "@/lib/routing-logic";
import { MIN_GEOCODE_QUERY_LEN, parseLatLngPair, shouldGeocodeQuery } from "@/lib/routing-logic";

export type GeocodeResult =
  | { ok: true; point: LatLng; label?: string }
  | { ok: false; error: string };

/**
 * Resolve one endpoint: geocode place name if query is non-trivial, else parse lat/lng fields.
 */
export async function resolveRouteEndpoint(
  query: string,
  latStr: string,
  lngStr: string,
  role: "source" | "destination"
): Promise<GeocodeResult> {
  const q = query.trim();
  if (shouldGeocodeQuery(q)) {
    try {
      const res = await fetch(`/api/geocode?q=${encodeURIComponent(q)}`);
      const data = (await res.json()) as {
        error?: string;
        lat?: number;
        lng?: number;
        label?: string;
      };
      if (!res.ok || data.lat == null || data.lng == null) {
        return {
          ok: false,
          error:
            data.error ??
            `Could not find ${role === "source" ? "source" : "destination"}: "${q}"`,
        };
      }
      return {
        ok: true,
        point: { lat: data.lat, lng: data.lng },
        label: data.label,
      };
    } catch {
      return { ok: false, error: `Geocoding failed for ${role}.` };
    }
  }

  const parsed = parseLatLngPair(latStr, lngStr);
  if (!parsed) {
    return {
      ok: false,
      error:
        role === "source"
          ? "Enter a source place name (2+ characters) or valid latitude & longitude."
          : "Enter a destination place name (2+ characters) or valid latitude & longitude.",
    };
  }
  return { ok: true, point: parsed };
}

export { MIN_GEOCODE_QUERY_LEN, shouldGeocodeQuery };
