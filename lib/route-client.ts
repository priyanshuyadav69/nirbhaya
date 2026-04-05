import type { Feature, LineString } from "geojson";
import type { LatLng } from "@/lib/routing-logic";
import type { TimeSlot } from "@/types";

export type RouteApiResponse = {
  error?: string;
  feature?: Feature<LineString>;
  directFeature?: Feature<LineString>;
  distance_m?: number;
  duration_s?: number;
  direct_distance_m?: number;
  direct_duration_s?: number;
  explanation?: string;
};

/**
 * POST /api/routes — safer + direct polylines for map.
 */
export async function generateRoute(
  source: LatLng,
  destination: LatLng,
  timeSlot: TimeSlot
): Promise<{ ok: true; data: RouteApiResponse } | { ok: false; error: string }> {
  try {
    const res = await fetch("/api/routes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        source: [source.lng, source.lat],
        destination: [destination.lng, destination.lat],
        time_slot: timeSlot,
      }),
    });
    const data = (await res.json()) as RouteApiResponse;
    if (!res.ok || !data.feature) {
      return { ok: false, error: data.error ?? "Could not compute route." };
    }
    return { ok: true, data };
  } catch {
    return { ok: false, error: "Network error while computing route." };
  }
}
