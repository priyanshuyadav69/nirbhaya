/** Leaflet circle fill: green = low, yellow = medium, red = high severity. */
export function markerFillForSeverity(severity: number): string {
  if (severity <= 2) return "#22c55e";
  if (severity <= 3) return "#eab308";
  return "#ef4444";
}

export function markerRadiusForSeverity(severity: number): number {
  return 7 + severity * 2.5;
}

export function markerStrokeForSeverity(severity: number): string {
  return "#ffffff";
}
