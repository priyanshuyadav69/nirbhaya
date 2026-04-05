"use client";

import dynamic from "next/dynamic";
import { Card } from "@/components/Card";

const ReportLocationMap = dynamic(
  () =>
    import("@/components/ReportLocationMap").then((m) => m.ReportLocationMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[min(52vh,420px)] min-h-[260px] w-full items-center justify-center rounded-2xl border border-gray-100 bg-gray-50 text-sm text-gray-500">
        Loading map…
      </div>
    ),
  }
);

export function ReportMapColumn({
  latitude,
  longitude,
  onLocationChange,
}: {
  latitude: number;
  longitude: number;
  onLocationChange: (lat: number, lng: number) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="relative">
        <ReportLocationMap
          latitude={latitude}
          longitude={longitude}
          onLocationChange={onLocationChange}
        />
      </div>
      <Card variant="muted" className="flex gap-3 border-purple-100 bg-purple-50/80 p-4">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-purple-700 text-sm font-bold text-white">
          i
        </span>
        <p className="text-sm font-medium leading-relaxed text-purple-950">
          <strong className="font-bold">Place the pin:</strong> tap the map where the
          incident happened. You can fine-tune latitude and longitude in the form.
        </p>
      </Card>
    </div>
  );
}
