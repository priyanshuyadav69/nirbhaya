"use client";

import dynamic from "next/dynamic";
import React from "react";
import type { Feature, LineString } from "geojson";
import type { HeatmapCluster, SafetyReport } from "@/types";
import type { ResolvedPlace } from "@/types/places";
import { HeatmapLayer } from "@/components/HeatmapLayer";

const SafetyMap = dynamic(
  () => import("@/components/SafetyMap").then((m) => m.SafetyMap),
  { ssr: false, loading: () => <MapSkeleton /> }
);

export function MapSkeleton() {
  return (
    <div className="flex h-full min-h-[280px] w-full animate-pulse items-center justify-center bg-gray-100 text-sm text-gray-400">
      Loading map…
    </div>
  );
}

/** Catches Leaflet / tile errors so the rest of the page keeps working. */
export class MapErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

/** Light, minimal map illustration with routes and risk zone — used without live map. */
export function PremiumStaticMap({
  className = "",
  showRisk = true,
  showRoutes = true,
}: {
  className?: string;
  showRisk?: boolean;
  showRoutes?: boolean;
}) {
  return (
    <div
      className={`relative h-full min-h-[280px] w-full overflow-hidden bg-gradient-to-br from-slate-100 via-gray-50 to-violet-50/40 ${className}`}
    >
      <svg
        className="absolute inset-0 h-full w-full opacity-[0.35]"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden
      >
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#c4b5fd" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
        <path
          d="M0 65 Q 120 40, 240 70 T 480 55"
          fill="none"
          stroke="#e5e7eb"
          strokeWidth="3"
        />
        <path
          d="M40 100 Q 200 130, 360 90 T 640 110"
          fill="none"
          stroke="#e5e7eb"
          strokeWidth="2"
        />
        <path
          d="M80 0 Q 100 180, 60 320"
          fill="none"
          stroke="#ddd6fe"
          strokeWidth="2"
        />
      </svg>
      {showRisk && <HeatmapLayer />}
      {showRoutes && (
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 400 320"
          preserveAspectRatio="xMidYMid meet"
          aria-hidden
        >
          <path
            d="M 72 200 Q 180 80 200 140 T 320 100"
            fill="none"
            stroke="#a855f7"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="6 8"
            opacity="0.85"
          />
          <path
            d="M 72 200 Q 120 220 200 200 T 340 120"
            fill="none"
            stroke="#7c3aed"
            strokeWidth="5"
            strokeLinecap="round"
            opacity="0.92"
          />
        </svg>
      )}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white/40 to-transparent" />
    </div>
  );
}

export type MapViewProps = {
  className?: string;
  /** @deprecated No longer used; map runs on free OSM tiles without a token. */
  accessToken?: string | null;
  clusters: HeatmapCluster[];
  reports?: SafetyReport[];
  routeFeature: Feature<LineString> | null;
  routeEndpoints?: {
    start: ResolvedPlace | null;
    end: ResolvedPlace | null;
  };
  onLngLatClick?: (lng: number, lat: number) => void;
  initialCenter: { lng: number; lat: number };
  staticOnly?: boolean;
};

export function MapView({
  className = "",
  clusters,
  reports = [],
  routeFeature,
  routeEndpoints = { start: null, end: null },
  onLngLatClick,
  initialCenter,
  staticOnly,
}: MapViewProps) {
  const useLive = !staticOnly;

  if (!useLive) {
    return (
      <div className={`relative h-full w-full overflow-hidden rounded-2xl ${className}`}>
        <PremiumStaticMap />
      </div>
    );
  }

  const fallback = (
    <div className={`relative h-full min-h-[320px] w-full overflow-hidden rounded-2xl ${className}`}>
      <div className="absolute inset-0 z-[500] flex flex-col items-center justify-center gap-2 bg-white/90 px-4 text-center text-sm text-gray-600">
        <p className="font-semibold text-gray-800">Map unavailable</p>
        <p className="max-w-xs text-xs text-gray-500">
          The map could not be loaded. Check your connection or try again later.
        </p>
      </div>
      <PremiumStaticMap />
    </div>
  );

  return (
    <MapErrorBoundary fallback={fallback}>
      <div className={`relative h-full min-h-[320px] w-full overflow-hidden rounded-2xl ${className}`}>
        <SafetyMap
          clusters={clusters}
          reports={reports}
          routeFeature={routeFeature}
          routeEndpoints={routeEndpoints}
          onLngLatClick={onLngLatClick}
          initialCenter={initialCenter}
        />
      </div>
    </MapErrorBoundary>
  );
}

/** Compact map for report page — pin in center, pan implied via instructions. */
export function ReportMapPreview({
  searchPlaceholder = "Search street or locality…",
}: {
  searchPlaceholder?: string;
}) {
  return (
    <div className="relative h-[min(52vh,420px)] min-h-[260px] w-full overflow-hidden rounded-2xl border border-gray-100 bg-gray-100 shadow-inner">
      <PremiumStaticMap showRoutes={false} />
      <div className="absolute left-3 right-3 top-3 z-10">
        <div className="flex items-center gap-2 rounded-2xl border border-gray-100 bg-white/95 px-3 py-2.5 shadow-lg backdrop-blur-sm">
          <SearchIcon className="h-5 w-5 shrink-0 text-gray-400" />
          <input
            type="search"
            placeholder={searchPlaceholder}
            className="min-w-0 flex-1 border-0 bg-transparent text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-0"
            readOnly
            aria-label="Search location"
          />
        </div>
      </div>
      <div className="pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2">
        <div className="relative flex h-14 w-14 items-center justify-center drop-shadow-lg">
          <span className="absolute h-12 w-12 rounded-full bg-red-500/25 blur-md" />
          <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-b from-red-400 to-red-600 ring-4 ring-white">
            <span className="h-3 w-3 rounded-full bg-purple-700" />
          </span>
        </div>
      </div>
      <div className="absolute bottom-3 right-3 z-10 flex flex-col gap-2">
        <button
          type="button"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white text-lg font-medium text-gray-700 shadow-md transition hover:bg-gray-50"
          aria-label="Zoom in"
        >
          +
        </button>
        <button
          type="button"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white text-lg font-medium text-gray-700 shadow-md transition hover:bg-gray-50"
          aria-label="Zoom out"
        >
          −
        </button>
        <button
          type="button"
          className="rounded-full bg-gradient-to-r from-purple-700 to-purple-500 px-3 py-2 text-xs font-semibold text-white shadow-lg"
          aria-label="Use current location"
        >
          ⌖
        </button>
      </div>
    </div>
  );
}

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
    </svg>
  );
}
