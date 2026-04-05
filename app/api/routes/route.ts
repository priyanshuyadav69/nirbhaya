import { NextResponse } from "next/server";
import { fetchOsrmDrivingRoute } from "@/lib/osrm-route";
import { lineStringFeature } from "@/lib/safe-route";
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
          "source and destination must be [longitude, latitude] with valid ranges",
      },
      { status: 400 }
    );
  }

  if (haversineM(source, destination) < 80) {
    return NextResponse.json(
      {
        error:
          "Source and destination are the same or too close. Pick two different places.",
      },
      { status: 400 }
    );
  }

  const slot = typeof o.time_slot === "string" ? o.time_slot : "all";
  const validSlots: (TimeSlot | "all")[] = ["all", "morning", "evening", "night"];
  if (!validSlots.includes(slot as TimeSlot | "all")) {
    return NextResponse.json({ error: "Invalid time_slot" }, { status: 400 });
  }

  const osrm = await fetchOsrmDrivingRoute(source, destination);
  if ("error" in osrm) {
    return NextResponse.json({ error: osrm.error }, { status: 422 });
  }

  const explanation =
    "Route follows drivable roads (OpenStreetMap via OSRM). For walking, use this as an approximate path and stay alert.";

  return NextResponse.json({
    feature: lineStringFeature(osrm.geometry, { mode: "osrm_driving" }),
    distance_m: osrm.distance_m,
    duration_s: osrm.duration_s,
    explanation,
    time_slot: slot,
  });
}
