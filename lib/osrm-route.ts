import type { LineString } from "geojson";

type LngLat = [number, number];

export type OsrmRouteResult = {
  geometry: LineString;
  distance_m: number;
  duration_s: number;
};

/**
 * OSRM public demo — driving profile per API docs.
 * https://project-osrm.org/
 */
export async function fetchOsrmDrivingRoute(
  source: LngLat,
  destination: LngLat
): Promise<OsrmRouteResult | { error: string }> {
  const a = `${source[0]},${source[1]}`;
  const b = `${destination[0]},${destination[1]}`;
  const path = `${a};${b}`;
  const url = `https://router.project-osrm.org/route/v1/driving/${path}?overview=full&geometries=geojson`;

  try {
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
      next: { revalidate: 0 },
    });

    if (!res.ok) {
      return { error: "Routing service unavailable." };
    }

    const json = (await res.json()) as {
      code?: string;
      routes?: {
        geometry?: LineString;
        distance?: number;
        duration?: number;
      }[];
    };

    if (json.code !== "Ok" || !json.routes?.[0]?.geometry) {
      return {
        error: "No driving route found between these points. Try nearby places.",
      };
    }

    const r = json.routes[0];
    const geometry = r.geometry!;
    if (
      geometry.type !== "LineString" ||
      !Array.isArray(geometry.coordinates) ||
      geometry.coordinates.length < 2
    ) {
      return { error: "Invalid route geometry from router." };
    }

    return {
      geometry,
      distance_m: Math.round(r.distance ?? 0),
      duration_s: Math.round(r.duration ?? 0),
    };
  } catch {
    return { error: "Could not reach routing service." };
  }
}
