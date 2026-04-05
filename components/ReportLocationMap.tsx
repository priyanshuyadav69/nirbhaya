"use client";

import { useEffect } from "react";
import { CircleMarker, Popup, useMap, useMapEvents } from "react-leaflet";
import { ReportMapPopup } from "@/components/ReportMapPopup";
import {
  DEFAULT_MAP_CENTER,
  LeafletMapView,
} from "@/components/LeafletMapView";
import { ensureLeafletIcons } from "@/lib/leaflet-icons";
import {
  markerFillForSeverity,
  markerRadiusForSeverity,
  markerStrokeForSeverity,
} from "@/lib/report-markers";
import type { SafetyReport } from "@/types";
import type { ResolvedPlace } from "@/types/places";

if (typeof window !== "undefined") {
  ensureLeafletIcons();
}

function Recenter({
  lat,
  lng,
  zoom,
}: {
  lat: number;
  lng: number;
  zoom?: number;
}) {
  const map = useMap();
  useEffect(() => {
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
    try {
      map.setView([lat, lng], zoom ?? Math.max(map.getZoom(), 14), {
        animate: true,
      });
    } catch {
      /* ignore map errors during teardown */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- stable map; coords drive recentre
  }, [lat, lng, zoom]);
  return null;
}

function MapClick({
  onPick,
}: {
  onPick: (lat: number, lng: number) => void;
}) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export function ReportLocationMap({
  place,
  submittedReports,
  onAdjustPin,
}: {
  place: ResolvedPlace | null;
  submittedReports: SafetyReport[];
  onAdjustPin: (lat: number, lng: number) => void;
}) {
  const centerLat = place?.lat ?? DEFAULT_MAP_CENTER[0];
  const centerLng = place?.lng ?? DEFAULT_MAP_CENTER[1];

  return (
    <div className="relative h-[min(52vh,420px)] min-h-[260px] w-full overflow-hidden rounded-2xl border border-gray-100 bg-gray-100 shadow-inner">
      <LeafletMapView
        center={[centerLat, centerLng]}
        zoom={place ? 15 : 12}
        className="h-full min-h-[260px] !rounded-2xl"
      >
        <Recenter lat={centerLat} lng={centerLng} />
        <MapClick onPick={onAdjustPin} />
        {submittedReports.map((r) => (
          <CircleMarker
            key={r.id}
            center={[r.latitude, r.longitude]}
            radius={markerRadiusForSeverity(r.severity)}
            pathOptions={{
              color: markerStrokeForSeverity(r.severity),
              weight: 2,
              fillColor: markerFillForSeverity(r.severity),
              fillOpacity: 0.88,
            }}
          >
            <Popup>
              <ReportMapPopup report={r} />
            </Popup>
          </CircleMarker>
        ))}
        {place && (
          <CircleMarker
            center={[place.lat, place.lng]}
            radius={12}
            pathOptions={{
              color: "#ffffff",
              weight: 2,
              fillColor: "#a855f7",
              fillOpacity: 0.92,
            }}
          >
            <Popup>
              <div className="text-xs text-gray-800">
                <p className="font-medium">Draft pin</p>
                <p>{place.label}</p>
              </div>
            </Popup>
          </CircleMarker>
        )}
      </LeafletMapView>
    </div>
  );
}
