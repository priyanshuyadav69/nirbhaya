"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Feature, LineString } from "geojson";
import { FilterToggle } from "@/components/FilterToggle";
import { FloatingButton } from "@/components/FloatingButton";
import { LocationSearchInput } from "@/components/LocationSearchInput";
import { MapView } from "@/components/MapView";
import { RouteCard } from "@/components/RouteCard";
import { Card } from "@/components/Card";
import { generateRoute } from "@/lib/route-client";
import { validateRouteEndpoints } from "@/lib/routing-logic";
import type { HeatmapCluster, SafetyReport } from "@/types";
import type { TimeSlot } from "@/types";
import type { ResolvedPlace } from "@/types/places";

const DEFAULT_CENTER = { lng: 77.209, lat: 28.6139 };

export function MapPageClient() {
  const [timeSlot, setTimeSlot] = useState<TimeSlot>("morning");
  const [clusters, setClusters] = useState<HeatmapCluster[]>([]);
  const [reports, setReports] = useState<SafetyReport[]>([]);
  const [routeFeature, setRouteFeature] = useState<Feature<LineString> | null>(
    null
  );
  const [sourcePlace, setSourcePlace] = useState<ResolvedPlace | null>(null);
  const [destPlace, setDestPlace] = useState<ResolvedPlace | null>(null);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [routeMeta, setRouteMeta] = useState<{
    distance_m: number;
    duration_s: number;
  } | null>(null);
  const [routeExplanation, setRouteExplanation] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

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

  const mapCenter = useMemo(() => {
    if (sourcePlace && destPlace) {
      return {
        lat: (sourcePlace.lat + destPlace.lat) / 2,
        lng: (sourcePlace.lng + destPlace.lng) / 2,
      };
    }
    if (sourcePlace)
      return { lat: sourcePlace.lat, lng: sourcePlace.lng };
    if (destPlace) return { lat: destPlace.lat, lng: destPlace.lng };
    return DEFAULT_CENTER;
  }, [sourcePlace, destPlace]);

  useEffect(() => {
    if (!sourcePlace || !destPlace) {
      abortRef.current?.abort();
      setRouteFeature(null);
      setRouteMeta(null);
      setRouteExplanation(null);
      setApiError(null);
      setLoading(false);
      return;
    }

    const v = validateRouteEndpoints(
      { lat: sourcePlace.lat, lng: sourcePlace.lng },
      { lat: destPlace.lat, lng: destPlace.lng }
    );
    if (!v.ok) {
      setRouteFeature(null);
      setRouteMeta(null);
      setRouteExplanation(null);
      setApiError(v.error);
      return;
    }

    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;

    const t = window.setTimeout(async () => {
      setLoading(true);
      setApiError(null);
      try {
        const route = await generateRoute(
          { lat: sourcePlace.lat, lng: sourcePlace.lng },
          { lat: destPlace.lat, lng: destPlace.lng },
          timeSlot,
          { signal: ac.signal }
        );
        if (ac.signal.aborted) return;
        if (!route.ok) {
          setRouteFeature(null);
          setRouteMeta(null);
          setRouteExplanation(null);
          setApiError(route.error);
          return;
        }
        const data = route.data;
        setRouteFeature(data.feature ?? null);
        setRouteExplanation(data.explanation ?? null);
        if (data.distance_m != null && data.duration_s != null) {
          setRouteMeta({
            distance_m: data.distance_m,
            duration_s: data.duration_s,
          });
        } else {
          setRouteMeta(null);
        }
      } catch {
        if (ac.signal.aborted) return;
        setRouteFeature(null);
        setRouteMeta(null);
        setRouteExplanation(null);
        setApiError("Something went wrong. Try again.");
      } finally {
        if (!ac.signal.aborted) setLoading(false);
      }
    }, 480);

    return () => {
      window.clearTimeout(t);
      ac.abort();
    };
  }, [sourcePlace, destPlace, timeSlot]);

  const routeStats = useMemo(() => {
    if (routeMeta) {
      const km = (routeMeta.distance_m / 1000).toFixed(1);
      const min = Math.max(1, Math.round(routeMeta.duration_s / 60));
      return { duration: `${min} min`, distance: `${km} km` };
    }
    return { duration: "—", distance: "—" };
  }, [routeMeta]);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-28 pt-4 sm:px-6 lg:flex lg:min-h-[calc(100dvh-4rem)] lg:gap-4 lg:px-8 lg:pb-8 lg:pt-6">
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
            Community reports for the selected time filter feed the heatmap and route
            context.
          </p>
        </Card>
      </aside>

      <div className="relative flex min-h-[min(55vh,480px)] flex-1 flex-col lg:min-h-[calc(100dvh-8rem)]">
        <div className="mb-2 lg:hidden">
          <FilterToggle
            value={timeSlot}
            onChange={setTimeSlot}
            layout="horizontal"
            title=""
            subtitle=""
          />
        </div>

        <div className="absolute left-3 right-3 top-3 z-20 max-h-[min(70vh,520px)] overflow-y-auto rounded-2xl border border-gray-100 bg-white/95 p-3 shadow-xl backdrop-blur-md sm:left-4 sm:p-4 lg:max-w-xl">
          <p className="mb-2 text-[11px] leading-relaxed text-gray-500">
            Search for a <strong className="text-gray-700">start</strong> and{" "}
            <strong className="text-gray-700">end</strong> place. The route updates
            automatically along roads (OpenStreetMap via OSRM).
          </p>
          <div className="space-y-3">
            <div>
              <span className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-gray-400">
                <PinIcon className="h-3.5 w-3.5 text-emerald-600" />
                Start
              </span>
              <LocationSearchInput
                fieldLabel="Start location"
                placeholder="e.g. Connaught Place, Delhi"
                value={sourcePlace}
                onChange={setSourcePlace}
                disabled={loading}
              />
            </div>
            <div>
              <span className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-gray-400">
                <PinIcon className="h-3.5 w-3.5 text-red-500" />
                End
              </span>
              <LocationSearchInput
                fieldLabel="End location"
                placeholder="e.g. Noida Sector 18"
                value={destPlace}
                onChange={setDestPlace}
                disabled={loading}
              />
            </div>
            {loading && (
              <p className="text-center text-xs font-medium text-purple-700">
                Computing route…
              </p>
            )}
          </div>
        </div>

        <div className="relative min-h-[min(55vh,480px)] flex-1 overflow-hidden rounded-2xl border border-gray-100 shadow-inner lg:min-h-0">
          <MapView
            clusters={clusters}
            reports={reports}
            routeFeature={routeFeature}
            routeEndpoints={{
              start: sourcePlace,
              end: destPlace,
            }}
            initialCenter={mapCenter}
          />
        </div>

        {routeExplanation && (
          <p className="mt-2 rounded-xl bg-purple-50 px-3 py-2 text-xs text-purple-900 ring-1 ring-purple-100">
            {routeExplanation}
          </p>
        )}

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

      <aside className="mt-4 flex w-full flex-col gap-4 lg:mt-0 lg:w-80 lg:shrink-0">
        <h2 className="text-lg font-bold text-gray-900">Route</h2>
        <RouteCard
          title="Road route"
          score={routeMeta ? "OSRM" : "—"}
          duration={routeStats.duration}
          distance={routeStats.distance}
          variant="active"
          badge={routeMeta ? "Driving" : "Pick two places"}
          factors={[
            { label: "Follows roads", level: "high" },
            { label: "Community heatmap", level: "medium" },
          ]}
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
