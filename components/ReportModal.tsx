"use client";

import { useEffect, useRef, useState } from "react";
import type { IncidentType, TimeSlot } from "@/types";

const INCIDENTS: { value: IncidentType; label: string }[] = [
  { value: "harassment", label: "Harassment" },
  { value: "stalking", label: "Stalking" },
  { value: "poor_lighting", label: "Poor lighting" },
  { value: "suspicious_activity", label: "Suspicious activity" },
  { value: "isolated_area", label: "Isolated area" },
];

const SLOTS: { value: TimeSlot; label: string }[] = [
  { value: "morning", label: "Morning" },
  { value: "evening", label: "Evening" },
  { value: "night", label: "Night" },
];

export function ReportModal({
  open,
  onClose,
  initialLat,
  initialLng,
  onSubmitted,
}: {
  open: boolean;
  onClose: () => void;
  initialLat: number | null;
  initialLng: number | null;
  onSubmitted: () => void;
}) {
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [incident, setIncident] = useState<IncidentType>("harassment");
  const [severity, setSeverity] = useState(3);
  const [timeSlot, setTimeSlot] = useState<TimeSlot>("evening");
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const wasOpen = useRef(false);

  useEffect(() => {
    if (open && !wasOpen.current && initialLat != null && initialLng != null) {
      setLat(String(initialLat.toFixed(5)));
      setLng(String(initialLng.toFixed(5)));
    }
    wasOpen.current = open;
  }, [open, initialLat, initialLng]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setMessage("");
    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      setStatus("error");
      setMessage("Enter valid latitude and longitude.");
      return;
    }
    try {
      const res = await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          latitude,
          longitude,
          location_name: null,
          incident_type: incident,
          severity,
          time_slot: timeSlot,
          description: notes.trim() || null,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setStatus("error");
        setMessage(data.error ?? "Could not submit report.");
        return;
      }
      setStatus("success");
      setMessage("Thank you — your anonymous report helps others stay informed.");
      onSubmitted();
    } catch {
      setStatus("error");
      setMessage("Network error. Try again.");
    }
  }

  function handleClose() {
    setStatus("idle");
    setMessage("");
    setNotes("");
    onClose();
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[55] flex items-end justify-center p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-title"
    >
      <button
        type="button"
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        aria-label="Close"
        onClick={handleClose}
      />
      <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-nirbhaya-border bg-nirbhaya-surface p-6 shadow-2xl">
        <h2 id="report-title" className="text-xl font-bold text-slate-50">
          Anonymous report
        </h2>
        <p className="mt-1 text-sm text-nirbhaya-muted">
          No account required. Location is approximate; be mindful of accuracy.
        </p>
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs font-medium text-slate-400">
              Latitude
              <input
                required
                type="text"
                inputMode="decimal"
                value={lat}
                onChange={(e) => setLat(e.target.value)}
                className="mt-1 w-full rounded-lg border border-nirbhaya-border bg-nirbhaya-bg px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </label>
            <label className="block text-xs font-medium text-slate-400">
              Longitude
              <input
                required
                type="text"
                inputMode="decimal"
                value={lng}
                onChange={(e) => setLng(e.target.value)}
                className="mt-1 w-full rounded-lg border border-nirbhaya-border bg-nirbhaya-bg px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </label>
          </div>
          <label className="block text-xs font-medium text-slate-400">
            Incident type
            <select
              value={incident}
              onChange={(e) => setIncident(e.target.value as IncidentType)}
              className="mt-1 w-full rounded-lg border border-nirbhaya-border bg-nirbhaya-bg px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
            >
              {INCIDENTS.map((i) => (
                <option key={i.value} value={i.value}>
                  {i.label}
                </option>
              ))}
            </select>
          </label>
          <div>
            <label className="text-xs font-medium text-slate-400">
              Severity (1–5)
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setSeverity(n)}
                  className={`h-10 w-10 rounded-lg text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    severity === n
                      ? "bg-amber-500 text-black"
                      : "border border-nirbhaya-border bg-nirbhaya-bg text-slate-200 hover:bg-white/5"
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
          <label className="block text-xs font-medium text-slate-400">
            Time slot
            <select
              value={timeSlot}
              onChange={(e) => setTimeSlot(e.target.value as TimeSlot)}
              className="mt-1 w-full rounded-lg border border-nirbhaya-border bg-nirbhaya-bg px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
            >
              {SLOTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-xs font-medium text-slate-400">
            Notes (optional)
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              maxLength={2000}
              className="mt-1 w-full resize-none rounded-lg border border-nirbhaya-border bg-nirbhaya-bg px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
              placeholder="Optional context — keep it factual"
            />
          </label>
          {message && (
            <p
              className={`rounded-lg px-3 py-2 text-sm ${
                status === "success"
                  ? "bg-emerald-950/60 text-emerald-200"
                  : "bg-red-950/50 text-red-200"
              }`}
            >
              {message}
            </p>
          )}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 rounded-xl border border-nirbhaya-border py-2.5 text-sm font-medium text-slate-300 hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={status === "loading"}
              className="flex-1 rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
            >
              {status === "loading" ? "Submitting…" : "Submit anonymously"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
