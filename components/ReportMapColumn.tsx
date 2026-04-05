"use client";

import dynamic from "next/dynamic";
import { Card } from "@/components/Card";
import { LocationSearchInput } from "@/components/LocationSearchInput";
import type { SafetyReport } from "@/types";
import type { ResolvedPlace } from "@/types/places";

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
  place,
  onPlaceChange,
  submittedReports,
}: {
  place: ResolvedPlace | null;
  onPlaceChange: (p: ResolvedPlace | null) => void;
  submittedReports: SafetyReport[];
}) {
  return (
    <div className="space-y-4">
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
          Search location to report
        </p>
        <LocationSearchInput
          fieldLabel="Search location to report"
          placeholder="e.g. Delhi, Karol Bagh…"
          value={place}
          onChange={onPlaceChange}
        />
      </div>

      <div className="relative">
        <ReportLocationMap
          place={place}
          submittedReports={submittedReports}
          onAdjustPin={(lat, lng) => {
            onPlaceChange(
              place
                ? { ...place, lat, lng }
                : { label: "Location on map", lat, lng }
            );
          }}
        />
      </div>
      <Card variant="muted" className="flex gap-3 border-purple-100 bg-purple-50/80 p-4">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-purple-700 text-sm font-bold text-white">
          i
        </span>
        <p className="text-sm font-medium leading-relaxed text-purple-950">
          <strong className="font-bold">Tip:</strong> pick a place from search, then tap the map
          if you need to fine-tune the pin. After you submit, your report appears here as a
          colored circle — no coordinates are shown.
        </p>
      </Card>
    </div>
  );
}
