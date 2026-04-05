"use client";

import Link from "next/link";
import { useState } from "react";
import type { IncidentType, TimeSlot } from "@/types";
import type { ResolvedPlace } from "@/types/places";

const INCIDENTS: { value: IncidentType; label: string }[] = [
  { value: "harassment", label: "Harassment" },
  { value: "stalking", label: "Stalking" },
  { value: "poor_lighting", label: "Poor lighting" },
  { value: "suspicious_activity", label: "Suspicious activity" },
  { value: "isolated_area", label: "Isolated area" },
];

export function ReportForm({ location }: { location: ResolvedPlace | null }) {
  const [incident, setIncident] = useState<IncidentType>("harassment");
  const [severity, setSeverity] = useState(3);
  const [timeSlot, setTimeSlot] = useState<TimeSlot>("evening");
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!location) {
      setStatus("error");
      setMessage("Choose a location using the search bar or by tapping the map.");
      return;
    }

    setStatus("loading");
    setMessage("");
    try {
      const res = await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          latitude: location.lat,
          longitude: location.lng,
          incident_type: incident,
          severity,
          time_slot: timeSlot,
          notes: notes.trim() || null,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setStatus("error");
        setMessage(data.error ?? "Could not submit report.");
        return;
      }
      setStatus("success");
      setMessage(
        "Thank you — your anonymous report is on the map. Open the Safety Map to see it with the matching time filter (morning / evening / night)."
      );
      setNotes("");
    } catch {
      setStatus("error");
      setMessage("Network error. Try again.");
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="relative rounded-2xl border border-gray-100 bg-white p-5 shadow-xl sm:p-7"
    >
      <div className="rounded-2xl border border-purple-100 bg-purple-50/60 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-purple-800">
          Incident location (required)
        </p>
        {location ? (
          <p className="mt-2 text-sm font-medium leading-snug text-purple-950">
            {location.label}
          </p>
        ) : (
          <p className="mt-2 text-sm leading-relaxed text-amber-900/90">
            Use <strong className="font-semibold">Search location to report</strong> above,
            or tap the map to drop a pin. Your exact position is stored only for the report,
            not shown here.
          </p>
        )}
      </div>

      <label className="mt-6 block text-xs font-semibold uppercase tracking-wide text-gray-500">
        Incident type
        <select
          value={incident}
          onChange={(e) => setIncident(e.target.value as IncidentType)}
          className="mt-2 w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-medium text-gray-900 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
        >
          {INCIDENTS.map((i) => (
            <option key={i.value} value={i.value}>
              {i.label}
            </option>
          ))}
        </select>
      </label>

      <div className="mt-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
          Time of day
        </p>
        <div className="mt-2 flex gap-2">
          {(
            [
              { v: "morning" as const, label: "Morning", Icon: SunMini },
              { v: "evening" as const, label: "Evening", Icon: SunsetMini },
              { v: "night" as const, label: "Night", Icon: MoonMini },
            ] as const
          ).map(({ v, label, Icon }) => {
            const active = timeSlot === v;
            return (
              <button
                key={v}
                type="button"
                onClick={() => setTimeSlot(v)}
                className={`flex flex-1 flex-col items-center gap-1 rounded-2xl border py-3 text-xs font-semibold transition motion-safe:hover:scale-[1.02] ${
                  active
                    ? "border-purple-400 bg-purple-50 text-purple-800"
                    : "border-gray-200 bg-gray-50 text-gray-600 hover:border-gray-300"
                }`}
              >
                <Icon className="h-5 w-5" />
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Severity level
          </p>
          <span className="rounded-full bg-pink-100 px-2.5 py-0.5 text-[11px] font-bold text-pink-800">
            Lvl {severity}
          </span>
        </div>
        <div className="mt-3 px-1">
          <input
            type="range"
            min={1}
            max={5}
            step={1}
            value={severity}
            onChange={(e) => setSeverity(Number(e.target.value))}
            className="h-2 w-full cursor-pointer appearance-none rounded-full bg-gradient-to-r from-emerald-200 via-amber-200 to-red-400 accent-purple-600"
            aria-valuemin={1}
            aria-valuemax={5}
            aria-valuenow={severity}
            aria-label="Severity level"
          />
          <div className="mt-1 flex justify-between text-[10px] font-medium uppercase text-gray-400">
            <span>Low risk</span>
            <span>Critical</span>
          </div>
        </div>
      </div>

      <label className="mt-6 block text-xs font-semibold uppercase tracking-wide text-gray-500">
        Description
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={4}
          maxLength={2000}
          placeholder="Briefly describe what makes this area unsafe…"
          className="mt-2 w-full resize-none rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
        />
      </label>

      {message && (
        <p
          className={`mt-4 rounded-2xl px-4 py-3 text-sm ${
            status === "success"
              ? "bg-emerald-50 text-emerald-900 ring-1 ring-emerald-100"
              : "bg-red-50 text-red-900 ring-1 ring-red-100"
          }`}
        >
          {message}
          {status === "success" && (
            <span className="mt-2 block">
              <Link
                href="/map"
                className="font-semibold text-purple-700 underline-offset-2 hover:underline"
              >
                Open Safety Map
              </Link>{" "}
              (use the same time-of-day filter you selected: {timeSlot}).
            </span>
          )}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "loading" || !location}
        className="mt-6 w-full rounded-full bg-gradient-to-r from-purple-700 to-purple-500 py-4 text-sm font-bold text-white shadow-lg transition motion-safe:hover:scale-[1.01] motion-safe:active:scale-[0.99] disabled:opacity-60"
      >
        {status === "loading" ? "Submitting…" : "Submit Anonymous Report"}
      </button>

      <p className="mt-4 flex items-center justify-center gap-2 text-center text-xs text-gray-500">
        <CheckIcon className="h-4 w-4 text-purple-600" />
        No personal information will be collected.
      </p>

      <Link
        href="/sos"
        className="absolute -bottom-3 right-4 inline-flex items-center gap-1 rounded-full bg-red-600 px-4 py-2 text-xs font-bold text-white shadow-lg transition motion-safe:hover:scale-105 hover:bg-red-700"
        aria-label="Emergency SOS"
      >
        <SosStar className="h-3.5 w-3.5" />
        SOS
      </Link>
    </form>
  );
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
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

function SunMini({ className }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden>
      <path d="M12 2.25a.75.75 0 01.75.75v2.25a.75.75 0 01-1.5 0V3a.75.75 0 01.75-.75zM7.5 12a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0z" />
    </svg>
  );
}

function SunsetMini({ className }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden>
      <path d="M9.75 3.75A.75.75 0 0110.5 3h3a.75.75 0 010 1.5h-3a.75.75 0 01-.75-.75zM12 15a3 3 0 100-6 3 3 0 000 6zm-7.5 3.75a.75.75 0 00-1.5 0v.375c0 .621.504 1.125 1.125 1.125h15.75c.621 0 1.125-.504 1.125-1.125V18.75a.75.75 0 00-1.5 0v.375H4.5v-.375z" />
    </svg>
  );
}

function MoonMini({ className }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden>
      <path
        fillRule="evenodd"
        d="M9.528 1.718a.75.75 0 01.162.819A8.97 8.97 0 009 6a9 9 0 009 9 8.97 8.97 0 003.463-.69.75.75 0 01.981.98 10.503 10.503 0 01-9.694 6.46c-5.799 0-10.5-4.701-10.5-10.5 0-4.368 2.667-8.112 6.46-9.694a.75.75 0 01.818.162z"
        clipRule="evenodd"
      />
    </svg>
  );
}
