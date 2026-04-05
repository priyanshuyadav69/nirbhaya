"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { Feature, LineString } from "geojson";
import { FilterToggle } from "@/components/FilterToggle";
import { FloatingButton } from "@/components/FloatingButton";
import { MapView } from "@/components/MapView";
import { RouteCard } from "@/components/RouteCard";
import { Card } from "@/components/Card";
import { resolveRouteEndpoint } from "@/lib/geocode-client";
import { generateRoute } from "@/lib/route-client";
import {
  validateRouteEndpoints,
  type LatLng,
} from "@/lib/routing-logic";
import type { HeatmapCluster, SafetyReport } from "@/types";
import type { TimeSlot } from "@/types";

/** Map camera before any route is computed */
const DEFAULT_CENTER = { lng: 77.209, lat: 28.6139 };

function fmtCoord(n: number) {
  return String(Math.round(n * 1e6) / 1e6);
}

function applyResolvedPoint(
  point: LatLng,
  setLat: (s: string) => void,
  setLng: (s: string) => void
) {
  setLat(fmtCoord(point.lat));
  setLng(fmtCoord(point.lng));
}

export function MapPageClient() {
  const [timeSlot, setTimeSlot] = useState<TimeSlot>("morning");
  const [clusters, setClusters] = useState<HeatmapCluster[]>([]);
  const [reports, setReports] = useState<SafetyReport[]>([]);
  const [routeFeature, setRouteFeature] = useState<Feature<LineString> | null>(null);
  const [directRouteFeature, setDirectRouteFeature] =
    useState<Feature<LineString> | null>(null);
  const [sourceLat, setSourceLat] = useState("");
  const [sourceLng, setSourceLng] = useState("");
  const [destLat, setDestLat] = useState("");
  const [destLng, setDestLng] = useState("");
  const [sourceSearch, setSourceSearch] = useState("");
  const [destSearch, setDestSearch] = useState("");
  const [geocodeBusy, setGeocodeBusy] = useState<"source" | "dest" | null>(null);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [routeMeta, setRouteMeta] = useState<{
    distance_m: number;
    duration_s: number;
    direct_distance_m: number;
    direct_duration_s: number;
  } | null>(null);
  const [routeExplanation, setRouteExplanation] = useState<string | null>(null);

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

  const parsedSource = useMemo(() => {
    const lat = parseFloat(sourceLat);
    const lng = parseFloat(sourceLng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
    return { lat, lng };
  }, [sourceLat, sourceLng]);

  const parsedDest = useMemo(() => {
    const lat = parseFloat(destLat);
    const lng = parseFloat(destLng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
    return { lat, lng };
  }, [destLat, destLng]);

  const mapCenter = useMemo(() => {
    if (parsedSource && parsedDest) {
      return {
        lat: (parsedSource.lat + parsedDest.lat) / 2,
        lng: (parsedSource.lng + parsedDest.lng) / 2,
      };
    }
    if (parsedSource) return { lat: parsedSource.lat, lng: parsedSource.lng };
    if (parsedDest) return { lat: parsedDest.lat, lng: parsedDest.lng };
    return DEFAULT_CENTER;
  }, [parsedSource, parsedDest]);

  async function geocode(which: "source" | "dest") {
    const query = which === "source" ? sourceSearch : destSearch;
    const latStr = which === "source" ? sourceLat : destLat;
    const lngStr = which === "source" ? sourceLng : destLng;
    setApiError(null);
    setGeocodeBusy(which);
    try {
      const result = await resolveRouteEndpoint(
        query,
        latStr,
        lngStr,
        which === "source" ? "source" : "destination"
      );
      if (!result.ok) {
        setApiError(result.error);
        return;
      }
      if (which === "source") {
        applyResolvedPoint(result.point, setSourceLat, setSourceLng);
      } else {
        applyResolvedPoint(result.point, setDestLat, setDestLng);
      }
    } finally {
      setGeocodeBusy(null);
    }
  }

  async function checkRoute(e: React.FormEvent) {
    e.preventDefault();
    setApiError(null);
    setRouteFeature(null);
    setDirectRouteFeature(null);
    setRouteMeta(null);
    setRouteExplanation(null);

    setLoading(true);
    try {
      const [srcRes, dstRes] = await Promise.all([
        resolveRouteEndpoint(sourceSearch, sourceLat, sourceLng, "source"),
        resolveRouteEndpoint(destSearch, destLat, destLng, "destination"),
      ]);

      if (!srcRes.ok) {
        setApiError(srcRes.error);
        return;
      }
      if (!dstRes.ok) {
        setApiError(dstRes.error);
        return;
      }

      applyResolvedPoint(srcRes.point, setSourceLat, setSourceLng);
      applyResolvedPoint(dstRes.point, setDestLat, setDestLng);

      const v = validateRouteEndpoints(srcRes.point, dstRes.point);
      if (!v.ok) {
        setApiError(v.error);
        return;
      }

      const route = await generateRoute(srcRes.point, dstRes.point, timeSlot);
      if (!route.ok) {
        setApiError(route.error);
        return;
      }

      const data = route.data;
      setRouteFeature(data.feature ?? null);
      setDirectRouteFeature(data.directFeature ?? null);
      setRouteExplanation(data.explanation ?? null);
      if (
        data.distance_m != null &&
        data.duration_s != null &&
        data.direct_distance_m != null &&
        data.direct_duration_s != null
      ) {
        setRouteMeta({
          distance_m: data.distance_m,
          duration_s: data.duration_s,
          direct_distance_m: data.direct_distance_m,
          direct_duration_s: data.direct_duration_s,
        });
      }
    } catch {
      setApiError("Something went wrong. Try again.");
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
    return { duration: "—", distance: "—" };
  }, [routeMeta]);

  const directStats = useMemo(() => {
    if (routeMeta) {
      const km = (routeMeta.direct_distance_m / 1000).toFixed(1);
      const min = Math.max(1, Math.round(routeMeta.direct_duration_s / 60));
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
            scoring.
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

        <form
          onSubmit={checkRoute}
          className="absolute left-3 right-3 top-3 z-20 max-h-[min(70vh,520px)] overflow-y-auto rounded-2xl border border-gray-100 bg-white/95 p-3 shadow-xl backdrop-blur-md sm:left-4 sm:p-4 lg:max-w-xl"
        >
          <p className="mb-2 text-[11px] leading-relaxed text-gray-500">
            Type place names (e.g. Delhi, Noida) and press{" "}
            <strong className="text-gray-700">Check Safe Route</strong> — we geocode
            on submit. If a name has 2+ characters, it overrides the lat/lng fields.
            Clear both name fields to use coordinates only.
          </p>
          <div className="space-y-3">
            <div>
              <span className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-gray-400">
                <PinIcon className="h-3.5 w-3.5 text-purple-600" />
                Source
              </span>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <input
                  type="search"
                  value={sourceSearch}
                  onChange={(e) => setSourceSearch(e.target.value)}
                  placeholder="Place name (e.g. Delhi, India)"
                  className="min-w-0 flex-1 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                />
                <button
                  type="button"
                  disabled={geocodeBusy !== null || loading}
                  onClick={() => geocode("source")}
                  className="shrink-0 rounded-xl border border-purple-200 bg-purple-50 px-3 py-2 text-xs font-semibold text-purple-800 hover:bg-purple-100 disabled:opacity-50"
                >
                  {geocodeBusy === "source" ? "Searching…" : "Find only"}
                </button>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <label className="text-[10px] font-medium text-gray-500">
                  Latitude
                  <input
                    value={sourceLat}
                    onChange={(e) => setSourceLat(e.target.value)}
                    placeholder="28.6139"
                    inputMode="decimal"
                    className="mt-0.5 w-full rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-xs text-gray-900 placeholder:text-gray-300"
                  />
                </label>
                <label className="text-[10px] font-medium text-gray-500">
                  Longitude
                  <input
                    value={sourceLng}
                    onChange={(e) => setSourceLng(e.target.value)}
                    placeholder="77.209"
                    inputMode="decimal"
                    className="mt-0.5 w-full rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-xs text-gray-900 placeholder:text-gray-300"
                  />
                </label>
              </div>
            </div>

            <div>
              <span className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-gray-400">
                <PinIcon className="h-3.5 w-3.5 text-purple-400" />
                Destination
              </span>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <input
                  type="search"
                  value={destSearch}
                  onChange={(e) => setDestSearch(e.target.value)}
                  placeholder="Place name (e.g. Noida, India)"
                  className="min-w-0 flex-1 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                />
                <button
                  type="button"
                  disabled={geocodeBusy !== null || loading}
                  onClick={() => geocode("dest")}
                  className="shrink-0 rounded-xl border border-purple-200 bg-purple-50 px-3 py-2 text-xs font-semibold text-purple-800 hover:bg-purple-100 disabled:opacity-50"
                >
                  {geocodeBusy === "dest" ? "Searching…" : "Find only"}
                </button>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <label className="text-[10px] font-medium text-gray-500">
                  Latitude
                  <input
                    value={destLat}
                    onChange={(e) => setDestLat(e.target.value)}
                    placeholder="28.5355"
                    inputMode="decimal"
                    className="mt-0.5 w-full rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-xs text-gray-900 placeholder:text-gray-300"
                  />
                </label>
                <label className="text-[10px] font-medium text-gray-500">
                  Longitude
                  <input
                    value={destLng}
                    onChange={(e) => setDestLng(e.target.value)}
                    placeholder="77.3910"
                    inputMode="decimal"
                    className="mt-0.5 w-full rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-xs text-gray-900 placeholder:text-gray-300"
                  />
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-purple-700 to-purple-500 px-5 py-3 text-sm font-bold text-white shadow-lg transition motion-safe:hover:scale-[1.02] disabled:opacity-60"
            >
              <SearchIcon className="h-4 w-4" />
              {loading ? "Geocoding & routing…" : "Check Safe Route"}
            </button>
          </div>
        </form>

        <div className="relative min-h-[min(55vh,480px)] flex-1 overflow-hidden rounded-2xl border border-gray-100 shadow-inner lg:min-h-0">
          <MapView
            clusters={clusters}
            reports={reports}
            routeFeature={routeFeature}
            directRouteFeature={directRouteFeature}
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
        <h2 className="text-lg font-bold text-gray-900">Route Analysis</h2>
        <RouteCard
          title="Safer path (weighted)"
          score={routeMeta ? "8.2" : "—"}
          duration={saferStats.duration}
          distance={saferStats.distance}
          variant="active"
          badge={routeMeta ? "Computed" : "Run check"}
          factors={[
            { label: "Risk avoidance", level: "high" },
            { label: "Community data", level: "medium" },
          ]}
        />
        <RouteCard
          title="Direct path (straight line)"
          score="—"
          duration={directStats.duration}
          distance={directStats.distance}
          variant="warning"
          warning={
            routeMeta
              ? "Red dashed line on map — shortest path, not adjusted for reports."
              : "Run “Check Safe Route” to compare distance and time."
          }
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
