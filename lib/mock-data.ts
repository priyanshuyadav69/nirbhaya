import type { SafetyReport, TimeSlot } from "@/types";

/** Demo coordinates around a generic city center for offline demos */
const BASE = { lat: 28.6139, lng: 77.209 }; // Delhi-ish, generic demo

export const MOCK_REPORTS: SafetyReport[] = [
  {
    id: "mock-1",
    latitude: BASE.lat + 0.008,
    longitude: BASE.lng + 0.004,
    incident_type: "harassment",
    severity: 4,
    time_slot: "evening",
    notes: "Crowded bus stop",
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: "mock-2",
    latitude: BASE.lat + 0.002,
    longitude: BASE.lng - 0.006,
    incident_type: "poor_lighting",
    severity: 3,
    time_slot: "night",
    notes: null,
    created_at: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: "mock-3",
    latitude: BASE.lat - 0.005,
    longitude: BASE.lng + 0.01,
    incident_type: "stalking",
    severity: 5,
    time_slot: "night",
    notes: "Alley near metro",
    created_at: new Date(Date.now() - 3600000 * 5).toISOString(),
  },
  {
    id: "mock-4",
    latitude: BASE.lat + 0.012,
    longitude: BASE.lng - 0.002,
    incident_type: "suspicious_activity",
    severity: 2,
    time_slot: "morning",
    notes: null,
    created_at: new Date().toISOString(),
  },
  {
    id: "mock-5",
    latitude: BASE.lat - 0.01,
    longitude: BASE.lng - 0.008,
    incident_type: "isolated_area",
    severity: 3,
    time_slot: "evening",
    notes: "Park path",
    created_at: new Date().toISOString(),
  },
];

export function filterReportsByTimeSlot(
  reports: SafetyReport[],
  slot: TimeSlot | "all"
): SafetyReport[] {
  if (slot === "all") return reports;
  return reports.filter((r) => r.time_slot === slot);
}
