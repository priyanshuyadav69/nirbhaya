"use client";

import { useEffect, useMemo } from "react";
import {
  CircleMarker,
  Polyline,
  Popup,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import "leaflet.heat";
import type { Feature, LineString } from "geojson";
import type { HeatmapCluster, IncidentType, SafetyReport } from "@/types";
import { LeafletMapView } from "@/components/LeafletMapView";

const INCIDENT_LABEL: Record<IncidentType, string> = {
  harassment: "Harassment",
  stalking: "Stalking",
  poor_lighting: "Poor lighting",
  suspicious_activity: "Suspicious activity",
  isolated_area: "Isolated area",
};

function fixLeafletDefaultIcons() {
  const proto = L.Icon.Default.prototype as unknown as { _getIconUrl?: string };
  delete proto._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl:
      "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  });
}

if (typeof window !== "undefined") {
  fixLeafletDefaultIcons();
}

function geoJsonLineToLatLngs(line: LineString): [number, number][] {
  return line.coordinates.map(([lng, lat]) => [lat, lng]);
}

function markerColorForSeverity(severity: number): string {
  if (severity <= 2) return "#22c55e";
  if (severity <= 3) return "#eab308";
  return "#ef4444";
}

function markerRadiusForSeverity(severity: number): number {
  return 6 + severity * 2;
}

function ReportHeatLayer({ reports }: { reports: SafetyReport[] }) {
  const map = useMap();

  const points = useMemo(() => {
    return reports.map((r) => {
      const intensity = 0.12 + (r.severity / 5) * 0.85;
      return [r.latitude, r.longitude, intensity] as [number, number, number];
    });
  }, [reports]);

  useEffect(() => {
    if (points.length === 0) return;
    const heatLayerFn = (
      L as typeof L & {
        heatLayer: (
          latlngs: [number, number, number][],
          options?: Record<string, unknown>
        ) => L.Layer;
      }
    ).heatLayer;
    const layer = heatLayerFn(points, {
      radius: 38,
      blur: 22,
      maxZoom: 17,
      max: 0.95,
      gradient: {
        0: "rgba(34,197,94,0.35)",
        0.4: "rgba(234,179,8,0.55)",
        0.65: "rgba(239,68,68,0.65)",
        1: "rgba(239,68,68,0.85)",
      },
    });
    layer.addTo(map);
    return () => {
      map.removeLayer(layer);
    };
  }, [map, points]);

  return null;
}

function MapResizeSync() {
  const map = useMap();
  useEffect(() => {
    const el = map.getContainer();
    const ro = new ResizeObserver(() => {
      map.invalidateSize({ animate: true });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [map]);
  return null;
}

function MapClickHandler({
  enabled,
  onClick,
}: {
  enabled: boolean;
  onClick?: (lng: number, lat: number) => void;
}) {
  const map = useMap();
  useMapEvents({
    click(e) {
      if (enabled) onClick?.(e.latlng.lng, e.latlng.lat);
    },
  });
  useEffect(() => {
    map.getContainer().style.cursor = enabled ? "crosshair" : "";
    return () => {
      map.getContainer().style.cursor = "";
    };
  }, [map, enabled]);
  return null;
}

function FitBounds({
  reports,
  clusters,
  routeFeature,
  directRouteFeature,
  initialCenter,
}: {
  reports: SafetyReport[];
  clusters: HeatmapCluster[];
  routeFeature: Feature<LineString> | null;
  directRouteFeature: Feature<LineString> | null;
  initialCenter: { lng: number; lat: number };
}) {
  const map = useMap();

  useEffect(() => {
    const latLngs: [number, number][] = [];
    for (const r of reports) {
      latLngs.push([r.latitude, r.longitude]);
    }
    for (const c of clusters) {
      latLngs.push([c.lat, c.lng]);
    }
    const addLine = (f: Feature<LineString> | null) => {
      if (!f?.geometry?.coordinates?.length) return;
      for (const [lng, lat] of f.geometry.coordinates) {
        latLngs.push([lat, lng]);
      }
    };
    addLine(routeFeature);
    addLine(directRouteFeature);

    if (latLngs.length === 0) {
      map.setView([initialCenter.lat, initialCenter.lng], 12, { animate: true });
      return;
    }

    const b = L.latLngBounds(latLngs);
    map.fitBounds(b, { padding: [48, 48], maxZoom: 14, animate: true });
  }, [
    map,
    reports,
    clusters,
    routeFeature,
    directRouteFeature,
    initialCenter.lat,
    initialCenter.lng,
  ]);

  return null;
}

export function SafetyMap({
  clusters,
  reports,
  routeFeature,
  directRouteFeature,
  onLngLatClick,
  initialCenter,
}: {
  clusters: HeatmapCluster[];
  reports: SafetyReport[];
  routeFeature: Feature<LineString> | null;
  directRouteFeature?: Feature<LineString> | null;
  onLngLatClick?: (lng: number, lat: number) => void;
  initialCenter: { lng: number; lat: number };
}) {
  const center: [number, number] = [initialCenter.lat, initialCenter.lng];
  const pickEnabled = Boolean(onLngLatClick);

  const safePath = useMemo(() => {
    if (!routeFeature?.geometry) return null;
    return geoJsonLineToLatLngs(routeFeature.geometry);
  }, [routeFeature]);

  const directPath = useMemo(() => {
    if (!directRouteFeature?.geometry) return null;
    return geoJsonLineToLatLngs(directRouteFeature.geometry);
  }, [directRouteFeature]);

  return (
    <LeafletMapView center={center} zoom={12}>
      <MapResizeSync />
      <MapClickHandler enabled={pickEnabled} onClick={onLngLatClick} />
      <FitBounds
        reports={reports}
        clusters={clusters}
        routeFeature={routeFeature}
        directRouteFeature={directRouteFeature ?? null}
        initialCenter={initialCenter}
      />
      <ReportHeatLayer reports={reports} />
      {reports.map((r) => (
        <CircleMarker
          key={r.id}
          center={[r.latitude, r.longitude]}
          radius={markerRadiusForSeverity(r.severity)}
          pathOptions={{
            color: "#ffffff",
            weight: 1,
            fillColor: markerColorForSeverity(r.severity),
            fillOpacity: 0.85,
          }}
        >
          <Popup>
            <div className="min-w-[140px] space-y-1 text-xs text-gray-800">
              <p className="font-semibold">
                {INCIDENT_LABEL[r.incident_type]}
              </p>
              <p>
                <span className="text-gray-500">Severity:</span> {r.severity}{" "}
                / 5
              </p>
              <p className="capitalize">
                <span className="text-gray-500">Time:</span> {r.time_slot}
              </p>
            </div>
          </Popup>
        </CircleMarker>
      ))}
      {directPath && directPath.length >= 2 && (
        <Polyline
          positions={directPath}
          pathOptions={{
            color: "#ef4444",
            weight: 3,
            opacity: 0.85,
            dashArray: "10 8",
            lineCap: "round",
          }}
        />
      )}
      {safePath && safePath.length >= 2 && (
        <Polyline
          positions={safePath}
          pathOptions={{
            color: "#7c3aed",
            weight: 5,
            opacity: 0.92,
            lineCap: "round",
            lineJoin: "round",
          }}
        />
      )}
    </LeafletMapView>
  );
}
