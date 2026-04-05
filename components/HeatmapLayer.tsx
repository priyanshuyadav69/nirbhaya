"use client";

/**
 * Decorative high-risk zone overlay for static map previews.
 * Live risk layers use Leaflet in SafetyMap (heat + markers).
 */
export function HeatmapLayer({
  className = "",
  label = "High Risk Zone",
}: {
  className?: string;
  label?: string;
}) {
  return (
    <div
      className={`pointer-events-none absolute left-[38%] top-[32%] flex h-36 w-36 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-start sm:h-44 sm:w-44 ${className}`}
      aria-hidden
    >
      <div className="absolute inset-0 rounded-full bg-red-500/15 blur-sm ring-1 ring-red-400/30" />
      <div className="absolute inset-2 rounded-full bg-red-500/10" />
      <span className="relative mt-2 inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-semibold text-red-700 shadow-md ring-1 ring-red-100">
        <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
          <path
            fillRule="evenodd"
            d="M9.401 3.003c1.155-2 4.043-2 5.197 0l7.355 12.748c1.154 2-.29 4.5-2.599 4.5H4.645c-2.309 0-3.752-2.5-2.598-4.5L9.4 3.003zM12 8.25a.75.75 0 01.75.75v3.75a.75.75 0 01-1.5 0V9a.75.75 0 01.75-.75zm0 8.25a.75.75 0 100-1.5.75.75 0 000 1.5z"
            clipRule="evenodd"
          />
        </svg>
        {label}
      </span>
    </div>
  );
}
