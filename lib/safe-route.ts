import type { HeatmapCluster } from "@/types";
import type { Feature, LineString } from "geojson";

type LngLat = [number, number];

function haversineM(a: LngLat, b: LngLat): number {
  const R = 6371000;
  const toR = (d: number) => (d * Math.PI) / 180;
  const dLat = toR(b[1] - a[1]);
  const dLon = toR(b[0] - a[0]);
  const la1 = toR(a[1]);
  const la2 = toR(b[1]);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(la1) * Math.cos(la2) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

function interpolate(a: LngLat, b: LngLat, t: number): LngLat {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

function routeRiskPenalty(
  coords: LngLat[],
  clusters: HeatmapCluster[]
): number {
  if (clusters.length === 0) return 0;
  let penalty = 0;
  const highs = clusters.filter((c) => c.risk_level === "high");
  const meds = clusters.filter((c) => c.risk_level === "medium");
  for (let i = 0; i < coords.length - 1; i++) {
    for (let s = 0; s <= 5; s++) {
      const p = interpolate(coords[i], coords[i + 1], s / 5);
      for (const c of highs) {
        const d = haversineM(p, [c.lng, c.lat]);
        if (d < 180) penalty += c.risk_score * (1 - d / 180);
      }
      for (const c of meds) {
        const d = haversineM(p, [c.lng, c.lat]);
        if (d < 120) penalty += c.risk_score * 0.35 * (1 - d / 120);
      }
    }
  }
  return penalty;
}

/** Bend midpoint perpendicular to line to reduce overlap with worst clusters */
function detourMidpoint(
  a: LngLat,
  b: LngLat,
  clusters: HeatmapCluster[]
): LngLat {
  const mid = interpolate(a, b, 0.5);
  if (clusters.length === 0) return mid;
  const sorted = [...clusters].sort((x, y) => y.risk_score - x.risk_score);
  const target = sorted[0];
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1e-9;
  const nx = -dy / len;
  const ny = dx / len;
  const away =
    (target.lng - mid[0]) * nx + (target.lat - mid[1]) * ny >= 0 ? -1 : 1;
  const offset = 0.004 * away;
  return [mid[0] + nx * offset, mid[1] + ny * offset];
}

export function buildSimulatedSafeRoute(
  source: LngLat,
  destination: LngLat,
  clusters: HeatmapCluster[]
): { geometry: LineString; explanation: string } {
  const mid = detourMidpoint(source, destination, clusters);
  const coords: LngLat[] = [source, mid, destination];
  const penalty = routeRiskPenalty(coords, clusters);
  const straight: LngLat[] = [source, destination];
  const straightPen = routeRiskPenalty(straight, clusters);
  const useDetour = penalty < straightPen * 0.92;
  const finalCoords = useDetour ? coords : straight;
  const explanation = useDetour
    ? "Approximate path bends to reduce exposure near higher-risk areas (simulated routing)."
    : "Direct path scores lower risk than a simple detour for this pair (simulated).";
  return {
    geometry: { type: "LineString", coordinates: finalCoords },
    explanation,
  };
}

export function lineStringFeature(
  geometry: LineString,
  props?: Record<string, unknown>
): Feature<LineString> {
  return { type: "Feature", geometry, properties: props ?? {} };
}

export function directLineString(source: LngLat, destination: LngLat): LineString {
  return { type: "LineString", coordinates: [source, destination] };
}
