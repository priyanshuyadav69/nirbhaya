"use client";

import { useEffect, useMemo } from "react";
import {
  CircleMarker,
  Marker,
  Polyline,
  Popup,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import type { Feature, LineString } from "geojson";
import type { HeatmapCluster, IncidentType, SafetyReport } from "@/types";
import type { ResolvedPlace } from "@/types/places";
import { LeafletMapView } from "@/components/LeafletMapView";
import { ensureLeafletIcons } from "@/lib/leaflet-icons";

const INCIDENT_LABEL: Record<IncidentType, string> = {
  harassment: "Harassment",
  stalking: "Stalking",
  poor_lighting: "Poor lighting",
  suspicious_activity: "Suspicious activity",
  isolated_area: "Isolated area",
};

if (typeof window !== "undefined") {
  ensureLeafletIcons();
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
    return reports
      .filter(
        (r) =>
          Number.isFinite(r.latitude) &&
          Number.isFinite(r.longitude) &&
          Math.abs(r.latitude) <= 90 &&
          Math.abs(r.longitude) <= 180
      )
      .map((r) => {
        const intensity = 0.12 + (r.severity / 5) * 0.85;
        return [r.latitude, r.longitude, intensity] as [number, number, number];
      });
  }, [reports]);

  useEffect(() => {
    if (points.length === 0) return;
    let cancelled = false;
    let layer: L.Layer | null = null;

    void import("leaflet.heat")
      .then(() => {
        if (cancelled) return;
        const heatLayerFn = (
          L as typeof L & {
            heatLayer?: (
              latlngs: [number, number, number][],
              options?: Record<string, unknown>
            ) => L.Layer;
          }
        ).heatLayer;
        if (typeof heatLayerFn !== "function") return;
        try {
          layer = heatLayerFn(points, {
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
        } catch {
          /* heatmap optional */
        }
      })
      .catch(() => {
        /* ignore failed heat plugin load */
      });

    return () => {
      cancelled = true;
      if (layer) {
        try {
          map.removeLayer(layer);
        } catch {
          /* ignore */
        }
      }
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
  routeEndpoints,
  initialCenter,
}: {
  reports: SafetyReport[];
  clusters: HeatmapCluster[];
  routeFeature: Feature<LineString> | null;
  routeEndpoints: {
    start: ResolvedPlace | null;
    end: ResolvedPlace | null;
  };
  initialCenter: { lng: number; lat: number };
}) {
  const map = useMap();

  useEffect(() => {
    const latLngs: [number, number][] = [];
    const pushValid = (lat: number, lng: number) => {
      if (
        Number.isFinite(lat) &&
        Number.isFinite(lng) &&
        Math.abs(lat) <= 90 &&
        Math.abs(lng) <= 180
      ) {
        latLngs.push([lat, lng]);
      }
    };
    for (const r of reports) {
      pushValid(r.latitude, r.longitude);
    }
    for (const c of clusters) {
      pushValid(c.lat, c.lng);
    }
    if (routeEndpoints.start)
      pushValid(routeEndpoints.start.lat, routeEndpoints.start.lng);
    if (routeEndpoints.end)
      pushValid(routeEndpoints.end.lat, routeEndpoints.end.lng);
    const addLine = (f: Feature<LineString> | null) => {
      if (!f?.geometry?.coordinates?.length) return;
      for (const pair of f.geometry.coordinates) {
        const lng = pair[0];
        const lat = pair[1];
        pushValid(lat, lng);
      }
    };
    addLine(routeFeature);

    try {
      if (latLngs.length === 0) {
        if (
          Number.isFinite(initialCenter.lat) &&
          Number.isFinite(initialCenter.lng)
        ) {
          map.setView([initialCenter.lat, initialCenter.lng], 12, {
            animate: true,
          });
        }
        return;
      }

      if (latLngs.length === 1) {
        map.setView(latLngs[0], 14, { animate: true });
        return;
      }

      const b = L.latLngBounds(latLngs);
      map.fitBounds(b, { padding: [48, 48], maxZoom: 14, animate: true });
    } catch {
      if (
        Number.isFinite(initialCenter.lat) &&
        Number.isFinite(initialCenter.lng)
      ) {
        map.setView([initialCenter.lat, initialCenter.lng], 12, {
          animate: false,
        });
      }
    }
  }, [
    map,
    reports,
    clusters,
    routeFeature,
    routeEndpoints.start,
    routeEndpoints.end,
    initialCenter.lat,
    initialCenter.lng,
  ]);

  return null;
}

function endpointIcon(color: string) {
  return L.divIcon({
    className: "nirbhaya-endpoint-marker",
    html: `<div style="width:18px;height:18px;border-radius:50%;background:${color};border:3px solid #fff;box-shadow:0 1px 5px rgba(0,0,0,.35)"></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 18],
    popupAnchor: [0, -16],
  });
}

export function SafetyMap({
  clusters,
  reports,
  routeFeature,
  routeEndpoints = { start: null, end: null },
  onLngLatClick,
  initialCenter,
}: {
  clusters: HeatmapCluster[];
  reports: SafetyReport[];
  routeFeature: Feature<LineString> | null;
  routeEndpoints?: {
    start: ResolvedPlace | null;
    end: ResolvedPlace | null;
  };
  onLngLatClick?: (lng: number, lat: number) => void;
  initialCenter: { lng: number; lat: number };
}) {
  const center: [number, number] = [initialCenter.lat, initialCenter.lng];
  const pickEnabled = Boolean(onLngLatClick);

  const safePath = useMemo(() => {
    if (!routeFeature?.geometry) return null;
    return geoJsonLineToLatLngs(routeFeature.geometry);
  }, [routeFeature]);

  const startIcon = useMemo(() => endpointIcon("#22c55e"), []);
  const endIcon = useMemo(() => endpointIcon("#ef4444"), []);

  return (
    <LeafletMapView center={center} zoom={12}>
      <MapResizeSync />
      <MapClickHandler enabled={pickEnabled} onClick={onLngLatClick} />
      <FitBounds
        reports={reports}
        clusters={clusters}
        routeFeature={routeFeature}
        routeEndpoints={routeEndpoints}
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
      {routeEndpoints.start && (
        <Marker
          position={[routeEndpoints.start.lat, routeEndpoints.start.lng]}
          icon={startIcon}
        >
          <Popup>
            <div className="text-xs font-medium text-gray-800">
              Start: {routeEndpoints.start.label}
            </div>
          </Popup>
        </Marker>
      )}
      {routeEndpoints.end && (
        <Marker
          position={[routeEndpoints.end.lat, routeEndpoints.end.lng]}
          icon={endIcon}
        >
          <Popup>
            <div className="text-xs font-medium text-gray-800">
              End: {routeEndpoints.end.label}
            </div>
          </Popup>
        </Marker>
      )}
      {safePath && safePath.length >= 2 && (
        <>
          <Polyline
            positions={safePath}
            pathOptions={{
              color: "#22c55e",
              weight: 9,
              opacity: 0.28,
              lineCap: "round",
              lineJoin: "round",
            }}
          />
          <Polyline
            positions={safePath}
            pathOptions={{
              color: "#6d28d9",
              weight: 5,
              opacity: 0.95,
              lineCap: "round",
              lineJoin: "round",
            }}
          />
        </>
      )}
    </LeafletMapView>
  );
}
