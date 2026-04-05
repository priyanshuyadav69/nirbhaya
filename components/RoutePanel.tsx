"use client";

import { useState } from "react";
import type { Feature, LineString } from "geojson";
import type { TimeFilterValue } from "@/components/TimeFilter";

export function RoutePanel({
  timeSlot,
  onRoute,
  mapCenter,
}: {
  timeSlot: TimeFilterValue;
  onRoute: (feature: Feature<LineString> | null) => void;
  mapCenter: { lat: number; lng: number };
}) {
  const [srcLng, setSrcLng] = useState("");
  const [srcLat, setSrcLat] = useState("");
  const [dstLng, setDstLng] = useState("");
  const [dstLat, setDstLat] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [explanation, setExplanation] = useState<string | null>(null);
  const [meta, setMeta] = useState<{ distance_m: number; duration_s: number } | null>(null);

  function useMapCenterAsSource() {
    setSrcLng(mapCenter.lng.toFixed(5));
    setSrcLat(mapCenter.lat.toFixed(5));
  }

  async function planRoute(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setExplanation(null);
    setMeta(null);
    onRoute(null);
    const slng = parseFloat(srcLng);
    const slat = parseFloat(srcLat);
    const dlng = parseFloat(dstLng);
    const dlat = parseFloat(dstLat);
    if (
      !Number.isFinite(slng) ||
      !Number.isFinite(slat) ||
      !Number.isFinite(dlng) ||
      !Number.isFinite(dlat) ||
      Math.abs(slat) > 90 ||
      Math.abs(dlat) > 90 ||
      Math.abs(slng) > 180 ||
      Math.abs(dlng) > 180
    ) {
      setError("Enter valid coordinates (lng/lat).");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/routes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: [slng, slat],
          destination: [dlng, dlat],
          time_slot: timeSlot,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        feature?: Feature<LineString>;
        explanation?: string;
        distance_m?: number;
        duration_s?: number;
      };
      if (!res.ok || !data.feature) {
        setError(data.error ?? "Could not compute route.");
        return;
      }
      onRoute(data.feature);
      setExplanation(data.explanation ?? null);
      if (data.distance_m != null && data.duration_s != null) {
        setMeta({ distance_m: data.distance_m, duration_s: data.duration_s });
      }
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  }

  function clearRoute() {
    onRoute(null);
    setExplanation(null);
    setMeta(null);
    setError(null);
  }

  return (
    <div className="rounded-xl border border-nirbhaya-border bg-nirbhaya-surface/95 p-4 shadow-lg backdrop-blur-sm">
      <h3 className="text-sm font-semibold text-slate-100">Safer route</h3>
      <p className="mt-1 text-xs leading-relaxed text-nirbhaya-muted">
        Prefers segments with lower weighted risk from the current heatmap filter.
        Not turn-by-turn navigation.
      </p>
      <form onSubmit={planRoute} className="mt-3 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
            From
          </span>
          <button
            type="button"
            onClick={useMapCenterAsSource}
            className="rounded-md bg-white/5 px-2 py-1 text-[11px] text-blue-300 hover:bg-white/10"
          >
            Use map center
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <input
            placeholder="Lng"
            value={srcLng}
            onChange={(e) => setSrcLng(e.target.value)}
            className="rounded-lg border border-nirbhaya-border bg-nirbhaya-bg px-2 py-1.5 text-xs text-white placeholder:text-slate-600 focus:border-blue-500 focus:outline-none"
          />
          <input
            placeholder="Lat"
            value={srcLat}
            onChange={(e) => setSrcLat(e.target.value)}
            className="rounded-lg border border-nirbhaya-border bg-nirbhaya-bg px-2 py-1.5 text-xs text-white placeholder:text-slate-600 focus:border-blue-500 focus:outline-none"
          />
        </div>
        <span className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
          To
        </span>
        <div className="grid grid-cols-2 gap-2">
          <input
            placeholder="Lng"
            value={dstLng}
            onChange={(e) => setDstLng(e.target.value)}
            className="rounded-lg border border-nirbhaya-border bg-nirbhaya-bg px-2 py-1.5 text-xs text-white placeholder:text-slate-600 focus:border-blue-500 focus:outline-none"
          />
          <input
            placeholder="Lat"
            value={dstLat}
            onChange={(e) => setDstLat(e.target.value)}
            className="rounded-lg border border-nirbhaya-border bg-nirbhaya-bg px-2 py-1.5 text-xs text-white placeholder:text-slate-600 focus:border-blue-500 focus:outline-none"
          />
        </div>
        {error && (
          <p className="rounded-md bg-red-950/40 px-2 py-1.5 text-xs text-red-200">
            {error}
          </p>
        )}
        {explanation && (
          <p className="rounded-md bg-emerald-950/30 px-2 py-1.5 text-xs text-emerald-100/90">
            {explanation}
          </p>
        )}
        {meta && (
          <p className="text-[11px] text-nirbhaya-muted">
            ~{Math.round(meta.distance_m)} m · ~{Math.ceil(meta.duration_s / 60)}{" "}
            min walk (rough)
          </p>
        )}
        <div className="flex gap-2 pt-1">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 rounded-lg bg-blue-600 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
          >
            {loading ? "Planning…" : "Show on map"}
          </button>
          <button
            type="button"
            onClick={clearRoute}
            className="rounded-lg border border-nirbhaya-border px-3 py-2 text-xs text-slate-300 hover:bg-white/5"
          >
            Clear
          </button>
        </div>
      </form>
    </div>
  );
}
