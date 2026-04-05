"use client";

import { useEffect } from "react";
import { CircleMarker, Popup, useMap, useMapEvents } from "react-leaflet";
import { LeafletMapView } from "@/components/LeafletMapView";
import { ensureLeafletIcons } from "@/lib/leaflet-icons";

if (typeof window !== "undefined") {
  ensureLeafletIcons();
}

function Recenter({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  useEffect(() => {
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
    try {
      map.setView([lat, lng], Math.max(map.getZoom(), 14), { animate: true });
    } catch {
      /* ignore map errors during teardown */
    }
    // map instance from useMap is stable; only re-run when coordinates change
    // eslint-disable-next-line react-hooks/exhaustive-deps -- avoid effect loop with map identity
  }, [lat, lng]);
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
  latitude,
  longitude,
  onLocationChange,
}: {
  latitude: number;
  longitude: number;
  onLocationChange: (lat: number, lng: number) => void;
}) {
  return (
    <div className="relative h-[min(52vh,420px)] min-h-[260px] w-full overflow-hidden rounded-2xl border border-gray-100 bg-gray-100 shadow-inner">
      <LeafletMapView
        center={[latitude, longitude]}
        zoom={15}
        className="h-full min-h-[260px] !rounded-2xl"
      >
        <Recenter lat={latitude} lng={longitude} />
        <MapClick onPick={onLocationChange} />
        <CircleMarker
          center={[latitude, longitude]}
          radius={14}
          pathOptions={{
            color: "#5b21b6",
            weight: 2,
            fillColor: "#a855f7",
            fillOpacity: 0.92,
          }}
        >
          <Popup>Report pin — tap the map to place it at the incident location.</Popup>
        </CircleMarker>
      </LeafletMapView>
    </div>
  );
}
