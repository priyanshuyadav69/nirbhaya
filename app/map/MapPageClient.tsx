"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { Feature, LineString } from "geojson";
import { FilterToggle } from "@/components/FilterToggle";
import { FloatingButton } from "@/components/FloatingButton";
import { MapView } from "@/components/MapView";
import { RouteCard } from "@/components/RouteCard";
import { Card } from "@/components/Card";
import type { HeatmapCluster, SafetyReport } from "@/types";
import type { TimeSlot } from "@/types";

/* Aligned with mock heatmap data (Delhi-ish demo center in lib/mock-data) */
const DEMO = {
  center: { lng: 77.209, lat: 28.6139 },
  source: { label: "Rajiv Chowk Metro", lng: 77.218, lat: 28.632 },
  dest: { label: "India Gate", lng: 77.2295, lat: 28.6129 },
};

export function MapPageClient() {
  const [timeSlot, setTimeSlot] = useState<TimeSlot>("morning");
  const [clusters, setClusters] = useState<HeatmapCluster[]>([]);
  const [reports, setReports] = useState<SafetyReport[]>([]);
  const [routeFeature, setRouteFeature] = useState<Feature<LineString> | null>(
    null
  );
  const [directRouteFeature, setDirectRouteFeature] =
    useState<Feature<LineString> | null>(null);
  const [sourceLabel, setSourceLabel] = useState(DEMO.source.label);
  const [destLabel, setDestLabel] = useState(DEMO.dest.label);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [routeMeta, setRouteMeta] = useState<{
    distance_m: number;
    duration_s: number;
  } | null>(null);

  const loadClusters = useCallback(async (slot: TimeSlot) => {
    try {
      const [hRes, rRes] = await Promise.all([
        fetch(`/api/heatmap?time_slot=${slot}`),
        fetch(`/api/reports?time_slot=${slot}`),
      ]);
      const hData = (await hRes.json()) as { clusters?: HeatmapCluster[] };
      const rData = (await rRes.json()) as { reports?: SafetyReport[] };
      setClusters(hData.clusters ?? []);
      setReports(rData.reports ?? []);
    } catch {
      setClusters([]);
      setReports([]);
    }
  }, []);

  useEffect(() => {
    loadClusters(timeSlot);
  }, [timeSlot, loadClusters]);

  async function checkRoute(e: React.FormEvent) {
    e.preventDefault();
    setApiError(null);
    setRouteFeature(null);
    setDirectRouteFeature(null);
    setRouteMeta(null);
    setLoading(true);
    try {
      const res = await fetch("/api/routes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: [DEMO.source.lng, DEMO.source.lat],
          destination: [DEMO.dest.lng, DEMO.dest.lat],
          time_slot: timeSlot,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        feature?: Feature<LineString>;
        directFeature?: Feature<LineString>;
        distance_m?: number;
        duration_s?: number;
      };
      if (!res.ok || !data.feature) {
        setApiError(data.error ?? "Could not compute route.");
        return;
      }
      setRouteFeature(data.feature);
      setDirectRouteFeature(data.directFeature ?? null);
      if (data.distance_m != null && data.duration_s != null) {
        setRouteMeta({ distance_m: data.distance_m, duration_s: data.duration_s });
      }
    } catch {
      setApiError("Network error.");
    } finally {
      setLoading(false);
    }
  }

  const saferStats = useMemo(() => {
    if (routeMeta) {
      const km = (routeMeta.distance_m / 1000).toFixed(1);
      const min = Math.max(1, Math.round(routeMeta.duration_s / 60));
      return { duration: `${min} min`, distance: `${km} km` };
    }
    return { duration: "24 min", distance: "4.2 km" };
  }, [routeMeta]);

  const directStats = { duration: "18 min", distance: "3.1 km" };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-28 pt-4 sm:px-6 lg:flex lg:min-h-[calc(100dvh-4rem)] lg:gap-4 lg:px-8 lg:pb-8 lg:pt-6">
      {/* Desktop left sidebar */}
      <aside className="mb-3 hidden w-52 shrink-0 flex-col gap-4 lg:flex">
        <FilterToggle value={timeSlot} onChange={setTimeSlot} layout="vertical" />
        <Card variant="muted" className="p-4">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-pink-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-pink-500" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wide text-pink-600">
              Live
            </span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-gray-600">
            NIRBHAYA Sentinel is active. Your route is being monitored by community
            reports and lighting sensors.
          </p>
        </Card>
      </aside>

      <div className="relative flex min-h-[min(55vh,480px)] flex-1 flex-col lg:min-h-[calc(100dvh-8rem)]">
        {/* Mobile filters */}
        <div className="mb-2 lg:hidden">
          <FilterToggle
            value={timeSlot}
            onChange={setTimeSlot}
            layout="horizontal"
            title=""
            subtitle=""
          />
        </div>

        <form
          onSubmit={checkRoute}
          className="absolute left-3 right-3 top-3 z-20 flex max-w-md flex-col gap-2 rounded-2xl border border-gray-100 bg-white/95 p-3 shadow-xl backdrop-blur-md sm:left-4 sm:flex-row sm:flex-wrap sm:items-end sm:p-4 lg:max-w-lg"
        >
          <label className="min-w-0 flex-1 sm:min-w-[200px]">
            <span className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-gray-400">
              <PinIcon className="h-3.5 w-3.5 text-purple-600" />
              Source
            </span>
            <input
              value={sourceLabel}
              onChange={(e) => setSourceLabel(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm font-medium text-gray-900 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
            />
          </label>
          <label className="min-w-0 flex-1 sm:min-w-[200px]">
            <span className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-gray-400">
              <PinIcon className="h-3.5 w-3.5 text-purple-400" />
              Destination
            </span>
            <input
              value={destLabel}
              onChange={(e) => setDestLabel(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm font-medium text-gray-900 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-purple-700 to-purple-500 px-5 py-3 text-sm font-bold text-white shadow-lg transition motion-safe:hover:scale-[1.02] disabled:opacity-60 sm:w-auto sm:shrink-0"
          >
            <SearchIcon className="h-4 w-4" />
            {loading ? "Checking…" : "Check Safe Route"}
          </button>
        </form>

        <div className="relative min-h-[min(55vh,480px)] flex-1 overflow-hidden rounded-2xl border border-gray-100 shadow-inner lg:min-h-0">
          <MapView
            clusters={clusters}
            reports={reports}
            routeFeature={routeFeature}
            directRouteFeature={directRouteFeature}
            initialCenter={DEMO.center}
          />
        </div>

        {apiError && (
          <p className="mt-2 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800 ring-1 ring-red-100">
            {apiError}
          </p>
        )}

        <FloatingButton href="/sos" variant="sos" ariaLabel="Emergency SOS">
          <SosStar className="h-5 w-5" />
          SOS
        </FloatingButton>
      </div>

      {/* Route analysis */}
      <aside className="mt-4 flex w-full flex-col gap-4 lg:mt-0 lg:w-80 lg:shrink-0">
        <h2 className="text-lg font-bold text-gray-900">Route Analysis</h2>
        <RouteCard
          title="Safer Alternative"
          score={routeMeta ? "8.6" : "9.2"}
          duration={saferStats.duration}
          distance={saferStats.distance}
          variant="active"
          badge="Active"
          factors={[
            { label: "Lighting", level: "high" },
            { label: "Crowd", level: "medium" },
          ]}
        />
        <RouteCard
          title="Direct Path"
          score="5.8"
          duration={directStats.duration}
          distance={directStats.distance}
          variant="warning"
          warning="Poor lighting reported in last 2 hours"
        />
        <button
          type="button"
          className="flex w-full items-center justify-center gap-2 rounded-full border border-gray-200 bg-white py-3.5 text-sm font-semibold text-gray-800 shadow-md transition hover:bg-gray-50"
        >
          <ShareIcon className="h-4 w-4 text-purple-600" />
          Share Live Route
        </button>
      </aside>
    </div>
  );
}

function PinIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden>
      <path
        fillRule="evenodd"
        d="M11.54 22.351l.07.04.028.016a.76.76 0 00.723 0l.028-.015.071-.041a16.975 16.975 0 001.144-.742 19.58 19.58 0 002.683-2.282c1.944-1.99 3.963-4.98 3.963-8.827a8.25 8.25 0 00-16.5 0c0 3.846 2.02 6.837 3.963 8.827a19.58 19.58 0 002.682 2.282 16.975 16.975 0 001.145.742zM12 13.5a3 3 0 100-6 3 3 0 000 6z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
    </svg>
  );
}

function ShareIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186l9.566-5.314m-9.566 7.5l9.566 5.314m0 0a2.25 2.25 0 103.935 2.186 2.25 2.25 0 00-3.935-2.186zm0-12.814a2.25 2.25 0 103.935-2.186 2.25 2.25 0 00-3.935 2.186z" />
    </svg>
  );
}

function SosStar({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 2l2.4 7.4h7.6l-6 4.6 2.3 7-6.3-4.6-6.3 4.6 2.3-7-6-4.6h7.6z" />
    </svg>
  );
}
