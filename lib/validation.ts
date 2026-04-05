import type { IncidentType, TimeSlot } from "@/types";

const INCIDENT_TYPES: IncidentType[] = [
  "harassment",
  "stalking",
  "poor_lighting",
  "suspicious_activity",
  "isolated_area",
];

const TIME_SLOTS: TimeSlot[] = ["morning", "evening", "night"];

export type ParsedReportBody = {
  latitude: number;
  longitude: number;
  location_name: string | null;
  incident_type: IncidentType;
  severity: number;
  time_slot: TimeSlot;
  description: string | null;
};

export function parseReportBody(body: unknown):
  | { ok: true; data: ParsedReportBody }
  | { ok: false; message: string } {
  if (!body || typeof body !== "object") {
    return { ok: false, message: "Invalid JSON body" };
  }
  const o = body as Record<string, unknown>;

  const lat = Number(o.latitude);
  const lng = Number(o.longitude);
  if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
    return { ok: false, message: "latitude must be a number between -90 and 90" };
  }
  if (!Number.isFinite(lng) || lng < -180 || lng > 180) {
    return { ok: false, message: "longitude must be a number between -180 and 180" };
  }

  let location_name: string | null = null;
  if (o.location_name !== undefined && o.location_name !== null) {
    if (typeof o.location_name !== "string") {
      return { ok: false, message: "location_name must be a string" };
    }
    const t = o.location_name.trim();
    location_name = t.length ? t.slice(0, 500) : null;
  }

  const incident_type = o.incident_type;
  if (
    typeof incident_type !== "string" ||
    !INCIDENT_TYPES.includes(incident_type as IncidentType)
  ) {
    return {
      ok: false,
      message: `incident_type must be one of: ${INCIDENT_TYPES.join(", ")}`,
    };
  }

  const severity = Number(o.severity);
  if (!Number.isInteger(severity) || severity < 1 || severity > 5) {
    return { ok: false, message: "severity must be an integer from 1 to 5" };
  }

  const time_slot = o.time_slot;
  if (
    typeof time_slot !== "string" ||
    !TIME_SLOTS.includes(time_slot as TimeSlot)
  ) {
    return {
      ok: false,
      message: `time_slot must be one of: ${TIME_SLOTS.join(", ")}`,
    };
  }

  let description: string | null = null;
  const descRaw = o.description ?? o.notes;
  if (descRaw !== undefined && descRaw !== null) {
    if (typeof descRaw !== "string") {
      return { ok: false, message: "description must be a string" };
    }
    description = descRaw.slice(0, 2000) || null;
  }

  return {
    ok: true,
    data: {
      latitude: lat,
      longitude: lng,
      location_name,
      incident_type: incident_type as IncidentType,
      severity,
      time_slot: time_slot as TimeSlot,
      description,
    },
  };
}
