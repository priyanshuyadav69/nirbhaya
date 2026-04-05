import type { IncidentType, TimeSlot } from "@/types";

const INCIDENT_TYPES: IncidentType[] = [
  "harassment",
  "stalking",
  "poor_lighting",
  "suspicious_activity",
  "isolated_area",
];

const TIME_SLOTS: TimeSlot[] = ["morning", "evening", "night"];

export function parseReportBody(body: unknown): {
  ok: true;
  data: {
    latitude: number;
    longitude: number;
    incident_type: IncidentType;
    severity: number;
    time_slot: TimeSlot;
    notes: string | null;
  };
} | { ok: false; message: string } {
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

  const incident_type = o.incident_type;
  if (typeof incident_type !== "string" || !INCIDENT_TYPES.includes(incident_type as IncidentType)) {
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
  if (typeof time_slot !== "string" || !TIME_SLOTS.includes(time_slot as TimeSlot)) {
    return {
      ok: false,
      message: `time_slot must be one of: ${TIME_SLOTS.join(", ")}, or use morning/evening/night`,
    };
  }

  let notes: string | null = null;
  if (o.notes !== undefined && o.notes !== null) {
    if (typeof o.notes !== "string") {
      return { ok: false, message: "notes must be a string" };
    }
    notes = o.notes.slice(0, 2000);
  }

  return {
    ok: true,
    data: {
      latitude: lat,
      longitude: lng,
      incident_type: incident_type as IncidentType,
      severity,
      time_slot: time_slot as TimeSlot,
      notes,
    },
  };
}
