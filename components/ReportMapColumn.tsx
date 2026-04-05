"use client";

import { useState } from "react";
import type { TimeSlot } from "@/types";
import { ReportMapPreview } from "@/components/MapView";
import { FilterToggle } from "@/components/FilterToggle";
import { Card } from "@/components/Card";

export function ReportMapColumn() {
  const [slot, setSlot] = useState<TimeSlot>("morning");

  return (
    <div className="space-y-4">
      <div className="relative">
        <div className="absolute left-3 top-24 z-20 hidden lg:block">
          <FilterToggle
            value={slot}
            onChange={setSlot}
            title="Safety filters"
            subtitle=""
          />
        </div>
        <ReportMapPreview />
      </div>
      <Card variant="muted" className="flex gap-3 border-purple-100 bg-purple-50/80 p-4">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-purple-700 text-sm font-bold text-white">
          i
        </span>
        <p className="text-sm font-medium leading-relaxed text-purple-950">
          <strong className="font-bold">Pin precisely:</strong> Drag the map to place
          the pin at the exact location of the incident or concern.
        </p>
      </Card>
    </div>
  );
}
