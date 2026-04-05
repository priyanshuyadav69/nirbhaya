"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/Card";

const TOTAL = 5;

export function SOSPageClient() {
  const [seconds, setSeconds] = useState(TOTAL);
  const [cancelled, setCancelled] = useState(false);

  useEffect(() => {
    if (cancelled || seconds <= 0) return;
    const id = window.setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
  }, [cancelled, seconds]);

  const active = !cancelled && seconds > 0;
  const progress = cancelled ? 0 : seconds / TOTAL;

  return (
    <div className="mx-auto max-w-lg px-4 py-6 sm:py-10">
      <div className="flex flex-col items-center text-center">
        <div className="relative mx-auto h-44 w-44 sm:h-52 sm:w-52">
          <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100" aria-hidden>
            <circle
              cx="50"
              cy="50"
              r="46"
              fill="none"
              stroke="#FECACA"
              strokeWidth="3"
            />
            <circle
              cx="50"
              cy="50"
              r="46"
              fill="none"
              stroke="#DC2626"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 46 * progress} ${2 * Math.PI * 46}`}
              className="transition-all duration-1000 ease-linear"
            />
          </svg>
          <div className="absolute inset-3 flex flex-col items-center justify-center rounded-full bg-gradient-to-b from-red-500 to-red-700 text-white shadow-lg">
            <span className="text-5xl font-bold tabular-nums sm:text-6xl">
              {cancelled ? "—" : seconds}
            </span>
            <span className="text-xs font-semibold uppercase tracking-widest text-red-100">
              Seconds
            </span>
          </div>
        </div>

        <h1 className="mt-8 text-xl font-bold text-gray-900 sm:text-2xl">
          {cancelled
            ? "SOS Cancelled"
            : seconds === 0
              ? "Alert sent (demo)"
              : "Emergency Alert Initiating"}
        </h1>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-gray-600">
          {cancelled
            ? "You can close this screen or return home."
            : seconds === 0
              ? "In a real deployment, contacts and authorities would be notified."
              : `Alerting local authorities and emergency contacts in ${seconds}s.`}
        </p>

        {active && (
          <button
            type="button"
            onClick={() => setCancelled(true)}
            className="mt-6 rounded-full border border-gray-200 bg-white px-8 py-3 text-sm font-semibold text-gray-800 shadow-md transition hover:bg-gray-50"
          >
            Cancel SOS
          </button>
        )}
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        <Card className="relative p-4">
          <span className="absolute right-3 top-3 h-2 w-2 rounded-full bg-purple-500" />
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-100 text-purple-700">
            <GpsIcon className="h-5 w-5" />
          </div>
          <h2 className="mt-3 font-bold text-gray-900">Share Live Location</h2>
          <p className="mt-1 text-sm text-gray-600">Sending continuous GPS updates.</p>
        </Card>
        <Card className="p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-100 text-purple-700">
            <PhoneIcon className="h-5 w-5" />
          </div>
          <h2 className="mt-3 font-bold text-gray-900">Call Emergency Contact</h2>
          <p className="mt-1 text-sm text-gray-600">Dialing: Mom (Home).</p>
        </Card>
      </div>

      <div className="mt-8">
        <p className="mb-2 text-center text-[10px] font-bold uppercase tracking-widest text-gray-400">
          Emergency message preview
        </p>
        <Card className="overflow-hidden p-0">
          <div className="relative border-l-4 border-red-500 bg-white p-4 pr-10">
            <button
              type="button"
              className="absolute right-3 top-3 rounded-lg p-1 text-gray-400 hover:bg-gray-50 hover:text-gray-600"
              aria-label="Edit message"
            >
              <PencilIcon className="h-4 w-4" />
            </button>
            <p className="text-sm leading-relaxed text-gray-800">
              I need help immediately. My current location is shared via NIRBHAYA.
              Please check my live route map.
            </p>
          </div>
          <div className="p-4 pt-0">
            <button
              type="button"
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-purple-700 to-purple-500 py-4 text-sm font-bold text-white shadow-lg transition motion-safe:hover:opacity-95"
            >
              <SendIcon className="h-4 w-4" />
              Send Alert Message Now
            </button>
          </div>
        </Card>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1 text-[10px] font-semibold text-gray-600">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            SENTINEL ACTIVE
          </span>
          <span className="text-[10px] font-medium text-gray-400">NIRBHAYA GUARD V2.4</span>
        </div>
      </div>

      <Card className="mt-8 flex items-center gap-4 p-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-400">
          <MapMiniIcon className="h-7 w-7" />
        </div>
        <div className="min-w-0 flex-1 text-left">
          <p className="text-sm font-bold text-gray-900">Current Location</p>
          <p className="mt-0.5 text-xs text-gray-600">
            Sector 45, Residency Road · 12.9716° N, 77.5946° E
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-purple-100 px-2.5 py-1 text-[10px] font-bold text-purple-800">
          ● HIGH ACCURACY
        </span>
      </Card>

      <div
        className="fixed bottom-24 right-4 z-40 flex items-center gap-2 rounded-full bg-red-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-500/30 md:bottom-8"
        role="status"
        aria-label="SOS active"
      >
        <SosStar className="h-5 w-5" />
        SOS
      </div>
    </div>
  );
}

function GpsIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
    </svg>
  );
}

function PhoneIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
    </svg>
  );
}

function PencilIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
    </svg>
  );
}

function SendIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
    </svg>
  );
}

function MapMiniIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 6.75V15m6-6v8.25m.503 3.498l4.875-2.437c.381-.19.622-.58.622-1.006V4.82c0-.836-.88-1.38-1.628-1.006l-3.869 1.934c-.317.159-.69.159-1.006 0L9.503 3.252a1.125 1.125 0 00-1.006 0L3.622 5.689C3.24 5.88 3 6.27 3 6.695V19.18c0 .836.88 1.38 1.628 1.006l3.869-1.934c.317-.159.69-.159 1.006 0l4.994 2.497c.317.158.69.158 1.006 0z" />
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
