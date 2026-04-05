import type { HeatmapCluster, SafetyReport } from "@/types";

/** ~250m grid at mid-latitudes — simple to explain in viva */
const GRID_DEG = 0.0025;

function bucketCoord(v: number): number {
  return Math.round(v / GRID_DEG) * GRID_DEG;
}

function riskLevel(score: number): HeatmapCluster["risk_level"] {
  if (score < 6) return "low";
  if (score < 15) return "medium";
  return "high";
}

/**
 * MVP: risk_score = report_count × average_severity (per grid cell)
 */
export function buildHeatmapClusters(reports: SafetyReport[]): HeatmapCluster[] {
  const map = new Map<
    string,
    { sumSev: number; count: number; lat: number; lng: number }
  >();

  for (const r of reports) {
    const lat = bucketCoord(r.latitude);
    const lng = bucketCoord(r.longitude);
    const key = `${lat.toFixed(5)},${lng.toFixed(5)}`;
    const cur = map.get(key);
    if (cur) {
      cur.sumSev += r.severity;
      cur.count += 1;
    } else {
      map.set(key, { sumSev: r.severity, count: 1, lat, lng });
    }
  }

  const clusters: HeatmapCluster[] = [];
  let i = 0;
  map.forEach((v) => {
    const avg = v.sumSev / v.count;
    const risk_score = v.count * avg;
    clusters.push({
      id: `c-${i++}`,
      lat: v.lat,
      lng: v.lng,
      risk_score: Math.round(risk_score * 100) / 100,
      report_count: v.count,
      avg_severity: Math.round(avg * 100) / 100,
      risk_level: riskLevel(risk_score),
    });
  });
  return clusters;
}
