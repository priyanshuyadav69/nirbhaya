"use client";

import { MapContainer, TileLayer, ZoomControl } from "react-leaflet";

const OSM_ATTR =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

/** Default sample center: Delhi */
export const DEFAULT_MAP_CENTER: [number, number] = [28.6139, 77.209];

type LeafletMapViewProps = {
  center?: [number, number];
  zoom?: number;
  className?: string;
  children?: React.ReactNode;
};

/**
 * Reusable OpenStreetMap shell (MapContainer + OSM tiles + zoom controls).
 * Use inside dynamic client-only boundaries; children should be react-leaflet layers.
 */
export function LeafletMapView({
  center = DEFAULT_MAP_CENTER,
  zoom = 12,
  className = "",
  children,
}: LeafletMapViewProps) {
  return (
    <MapContainer
      center={center}
      zoom={zoom}
      className={`z-0 ${className}`}
      style={{ height: "100%", width: "100%", minHeight: "100%" }}
      scrollWheelZoom
      zoomControl={false}
    >
      <TileLayer
        attribution={OSM_ATTR}
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
      />
      <ZoomControl position="bottomright" />
      {children}
    </MapContainer>
  );
}
