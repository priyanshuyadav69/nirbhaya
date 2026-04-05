import type { SafetyReport } from "@/types";

const INCIDENT_LABEL: Record<SafetyReport["incident_type"], string> = {
  harassment: "Harassment",
  stalking: "Stalking",
  poor_lighting: "Poor lighting",
  suspicious_activity: "Suspicious activity",
  isolated_area: "Isolated area",
};

export function ReportsList({
  reports,
  loading,
  error,
}: {
  reports: SafetyReport[];
  loading: boolean;
  error: string | null;
}) {
  if (loading) {
    return (
      <div className="rounded-xl border border-nirbhaya-border bg-nirbhaya-surface/95 p-4 text-sm text-nirbhaya-muted backdrop-blur-sm">
        Loading reports…
      </div>
    );
  }
  if (error) {
    return (
      <div className="rounded-xl border border-red-900/40 bg-red-950/20 p-4 text-sm text-red-200 backdrop-blur-sm">
        {error}
      </div>
    );
  }
  if (reports.length === 0) {
    return (
      <div className="rounded-xl border border-nirbhaya-border bg-nirbhaya-surface/95 p-4 text-sm text-nirbhaya-muted backdrop-blur-sm">
        No reports for this time filter yet. Submit an anonymous report to help
        build the map.
      </div>
    );
  }

  return (
    <div className="max-h-56 overflow-y-auto rounded-xl border border-nirbhaya-border bg-nirbhaya-surface/95 p-3 shadow-lg backdrop-blur-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        Recent ({reports.length})
      </p>
      <ul className="mt-2 space-y-2">
        {reports.slice(0, 12).map((r) => (
          <li
            key={r.id}
            className="rounded-lg border border-nirbhaya-border/60 bg-nirbhaya-bg/80 px-2.5 py-2 text-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium text-slate-200">
                {INCIDENT_LABEL[r.incident_type]}
              </span>
              <span className="shrink-0 text-amber-300/90">S{r.severity}</span>
            </div>
            <div className="mt-0.5 text-[11px] text-nirbhaya-muted capitalize">
              {r.time_slot} · {r.latitude.toFixed(3)}, {r.longitude.toFixed(3)}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
