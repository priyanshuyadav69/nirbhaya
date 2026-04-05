export type TimeSlot = "morning" | "evening" | "night";

export type IncidentType =
  | "harassment"
  | "stalking"
  | "poor_lighting"
  | "suspicious_activity"
  | "isolated_area";

export interface SafetyReport {
  id: string;
  latitude: number;
  longitude: number;
  /** Human-readable place name from search / geocoding */
  location_name: string | null;
  incident_type: IncidentType;
  severity: number;
  time_slot: TimeSlot;
  /** Free-text incident description */
  description: string | null;
  created_at: string;
}

export interface HeatmapCluster {
  id: string;
  lat: number;
  lng: number;
  risk_score: number;
  report_count: number;
  avg_severity: number;
  risk_level: "low" | "medium" | "high";
}

export interface RouteWaypoint {
  lng: number;
  lat: number;
}

export interface SafeRouteResponse {
  geometry: GeoJSON.LineString;
  distance_m: number;
  duration_s: number;
  explanation: string;
}
