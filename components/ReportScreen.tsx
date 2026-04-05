"use client";

import { useState } from "react";
import { DEFAULT_MAP_CENTER } from "@/components/LeafletMapView";
import { ReportForm } from "@/components/ReportForm";
import { ReportMapColumn } from "@/components/ReportMapColumn";

export function ReportScreen() {
  const [latitude, setLatitude] = useState(DEFAULT_MAP_CENTER[0]);
  const [longitude, setLongitude] = useState(DEFAULT_MAP_CENTER[1]);

  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:gap-10">
      <div className="animate-fade-up-delay">
        <ReportMapColumn
          latitude={latitude}
          longitude={longitude}
          onLocationChange={(lat, lng) => {
            setLatitude(lat);
            setLongitude(lng);
          }}
        />
      </div>

      <div className="animate-fade-up-delay-2">
        <ReportForm
          latitude={latitude}
          longitude={longitude}
          onCoordinatesChange={(lat, lng) => {
            setLatitude(lat);
            setLongitude(lng);
          }}
        />
      </div>
    </div>
  );
}
