"use client";

import type { IncidentType, SafetyReport, TimeSlot } from "@/types";
import { formatTime, formatTimeWithSlot } from "@/lib/time-format";

const INCIDENT_LABEL: Record<IncidentType, string> = {
  harassment: "Harassment",
  stalking: "Stalking",
  poor_lighting: "Poor lighting",
  suspicious_activity: "Suspicious activity",
  isolated_area: "Isolated area",
};

export function ReportMapPopup({ report }: { report: SafetyReport }) {
  const title = INCIDENT_LABEL[report.incident_type];
  const place =
    report.location_name?.trim() || "Location not specified";
  const whenLine = formatTimeWithSlot(report.created_at, report.time_slot);
  const relative = formatTime(report.created_at);

  return (
    <div className="min-w-[200px] max-w-[260px] space-y-1.5 text-xs leading-snug text-gray-800">
      <p className="font-semibold text-gray-900">{title} reported</p>
      <p>
        <span className="text-gray-500">Location:</span> {place}
      </p>
      <p>
        <span className="text-gray-500">Time:</span> {whenLine}
      </p>
      <p className="text-[11px] text-gray-500">Reported {relative}</p>
    </div>
  );
}
