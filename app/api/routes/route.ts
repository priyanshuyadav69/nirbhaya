import { NextResponse } from "next/server";
import { getReports } from "@/lib/reports-service";
import { filterReportsByTimeSlot } from "@/lib/mock-data";
import { buildHeatmapClusters } from "@/lib/risk";
import {
  buildSimulatedSafeRoute,
  directLineString,
  lineStringFeature,
} from "@/lib/safe-route";
import type { TimeSlot } from "@/types";

type LngLat = [number, number];

function parseCoord(v: unknown): LngLat | null {
  if (!Array.isArray(v) || v.length !== 2) return null;
  const lng = Number(v[0]);
  const lat = Number(v[1]);
  if (!Number.isFinite(lng) || !Number.isFinite(lat)) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  return [lng, lat];
}

function lineDistanceM(coords: LngLat[]): number {
  let distance_m = 0;
  const R = 6371000;
  const toR = (d: number) => (d * Math.PI) / 180;
  for (let i = 0; i < coords.length - 1; i++) {
    const a = coords[i];
    const b = coords[i + 1];
    const dLat = toR(b[1] - a[1]);
    const dLon = toR(b[0] - a[0]);
    const la1 = toR(a[1]);
    const la2 = toR(b[1]);
    const h =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(la1) * Math.cos(la2) * Math.sin(dLon / 2) ** 2;
    distance_m += 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
  }
  return distance_m;
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const o = body as Record<string, unknown>;
  const source = parseCoord(o.source);
  const destination = parseCoord(o.destination);
  if (!source || !destination) {
    return NextResponse.json(
      {
        error:
          "source and destination must be [longitude, latitude] arrays with valid ranges",
      },
      { status: 400 }
    );
  }

  const slot = typeof o.time_slot === "string" ? o.time_slot : "all";
  const validSlots: (TimeSlot | "all")[] = ["all", "morning", "evening", "night"];
  const timeSlot = validSlots.includes(slot as TimeSlot | "all")
    ? (slot as TimeSlot | "all")
    : "all";

  const all = await getReports();
  const filtered = filterReportsByTimeSlot(all, timeSlot);
  const clusters = buildHeatmapClusters(filtered);

  const sim = buildSimulatedSafeRoute(source, destination, clusters);
  const coords = sim.geometry.coordinates as LngLat[];
  const distance_m = lineDistanceM(coords);

  const directGeom = directLineString(source, destination);
  const directCoords = directGeom.coordinates as LngLat[];
  const direct_distance_m = lineDistanceM(directCoords);

  return NextResponse.json({
    feature: lineStringFeature(sim.geometry, { mode: "simulated_safe" }),
    directFeature: lineStringFeature(directGeom, { mode: "direct" }),
    distance_m: Math.round(distance_m),
    duration_s: Math.round(distance_m / 1.3),
    direct_distance_m: Math.round(direct_distance_m),
    direct_duration_s: Math.round(direct_distance_m / 1.4),
    explanation: sim.explanation,
  });
}
