"use client";

import { useState } from "react";
import { ReportForm } from "@/components/ReportForm";
import { ReportMapColumn } from "@/components/ReportMapColumn";
import type { SafetyReport } from "@/types";
import type { ResolvedPlace } from "@/types/places";

export function ReportScreen() {
  const [place, setPlace] = useState<ResolvedPlace | null>(null);
  const [submittedOnPage, setSubmittedOnPage] = useState<SafetyReport[]>([]);

  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:gap-10">
      <div className="animate-fade-up-delay">
        <ReportMapColumn
          place={place}
          onPlaceChange={setPlace}
          submittedReports={submittedOnPage}
        />
      </div>

      <div className="animate-fade-up-delay-2">
        <ReportForm
          location={place}
          onReportCreated={(r) =>
            setSubmittedOnPage((prev) => [
              r,
              ...prev.filter((x) => x.id !== r.id),
            ])
          }
        />
      </div>
    </div>
  );
}
