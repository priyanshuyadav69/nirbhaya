import { Card } from "@/components/Card";

export type RouteCardVariant = "active" | "warning" | "neutral";

type RouteCardProps = {
  title: string;
  score: string;
  scoreLabel?: string;
  duration: string;
  distance: string;
  variant?: RouteCardVariant;
  badge?: string;
  warning?: string;
  factors?: { label: string; level: "high" | "medium" | "low" }[];
  className?: string;
};

export function RouteCard({
  title,
  score,
  scoreLabel = "Safety Score",
  duration,
  distance,
  variant = "neutral",
  badge,
  warning,
  factors,
  className = "",
}: RouteCardProps) {
  const isActive = variant === "active";
  const isWarning = variant === "warning";

  return (
    <Card
      className={`relative overflow-hidden p-4 sm:p-5 ${className} ${
        isActive
          ? "border-purple-200/80 bg-gradient-to-br from-purple-50 via-white to-pink-50/50 shadow-float"
          : isWarning
            ? "border-gray-100 bg-white"
            : ""
      }`.trim()}
      variant="default"
    >
      {badge && (
        <span className="absolute right-4 top-4 rounded-full bg-purple-600 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
          {badge}
        </span>
      )}
      <h3 className="pr-16 text-sm font-semibold text-gray-900">{title}</h3>
      <div className="mt-3 flex items-baseline gap-1">
        <span className="text-3xl font-bold tracking-tight text-gray-900">{score}</span>
        <span className="text-sm font-medium text-gray-500">/10</span>
      </div>
      <p className="text-xs text-gray-500">{scoreLabel}</p>
      <div className="mt-4 flex gap-6 text-sm">
        <div>
          <p className="text-xs text-gray-400">Time</p>
          <p className="font-semibold text-gray-800">{duration}</p>
        </div>
        <div>
          <p className="text-xs text-gray-400">Distance</p>
          <p className="font-semibold text-gray-800">{distance}</p>
        </div>
      </div>
      {factors && factors.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2 border-t border-purple-100/80 pt-4">
          {factors.map((f) => (
            <span
              key={f.label}
              className="rounded-full bg-white/90 px-3 py-1 text-[11px] font-medium text-gray-600 ring-1 ring-gray-100"
            >
              {f.label}:{" "}
              <span
                className={
                  f.level === "high"
                    ? "text-emerald-600"
                    : f.level === "medium"
                      ? "text-amber-600"
                      : "text-gray-500"
                }
              >
                {f.level}
              </span>
            </span>
          ))}
        </div>
      )}
      {warning && (
        <p className="mt-4 flex items-start gap-2 rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-800 ring-1 ring-red-100">
          <EyeSlashIcon className="mt-0.5 h-4 w-4 shrink-0" />
          {warning}
        </p>
      )}
    </Card>
  );
}

function EyeSlashIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88"
      />
    </svg>
  );
}
