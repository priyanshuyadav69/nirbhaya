"use client";

import Link from "next/link";
import { useState, type FC } from "react";
import type { TimeSlot } from "@/types";
import { FilterToggle } from "@/components/FilterToggle";
import { PremiumStaticMap } from "@/components/MapView";

export function LandingHero() {
  const [timeSlot, setTimeSlot] = useState<TimeSlot>("morning");

  return (
    <section className="relative isolate min-h-[min(92dvh,820px)] overflow-hidden pb-28 pt-6 sm:pb-32 sm:pt-10">
      <div className="absolute inset-0 -z-10 scale-[1.02] opacity-[0.45] blur-[2px]">
        <PremiumStaticMap className="min-h-[120%] min-w-full" />
      </div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-white/85 via-white/70 to-nirbhaya-bg" />

      <div className="absolute left-4 top-28 z-10 hidden sm:block lg:left-8">
        <FilterToggle value={timeSlot} onChange={setTimeSlot} />
      </div>

      <Link
        href="/sos"
        className="absolute bottom-36 right-4 z-10 flex h-16 w-16 flex-col items-center justify-center rounded-full bg-gradient-to-b from-red-500 to-red-700 text-[10px] font-bold uppercase tracking-wide text-white shadow-xl shadow-red-500/40 transition motion-safe:hover:scale-105 sm:bottom-40 sm:right-8 sm:h-20 sm:w-20 sm:text-xs md:bottom-32"
        aria-label="Emergency SOS"
      >
        <SosStar className="mb-0.5 h-5 w-5 sm:h-6 sm:w-6" />
        SOS
      </Link>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-4 sm:hidden">
          <FilterToggle
            value={timeSlot}
            onChange={setTimeSlot}
            layout="horizontal"
            title=""
            subtitle=""
          />
        </div>
        <div className="max-w-2xl animate-fade-up pt-4 sm:pt-16 lg:pt-20">
          <p className="inline-flex items-center rounded-full bg-pink-100 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-pink-800 ring-1 ring-pink-200/80 sm:text-xs">
            Live safety monitoring active
          </p>
          <h1 className="mt-5 text-5xl font-extrabold tracking-tight text-gray-900 sm:text-6xl lg:text-7xl">
            NIRBHAYA
          </h1>
          <p className="mt-4 text-lg font-medium text-gray-600 sm:text-xl">
            Know the safer way before you go.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4">
            <Link
              href="/map"
              className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-purple-700 to-purple-500 px-8 py-3.5 text-sm font-bold text-white shadow-lg transition motion-safe:hover:scale-[1.02] motion-safe:active:scale-[0.98]"
            >
              View Safety Map
            </Link>
            <Link
              href="/report"
              className="inline-flex items-center justify-center rounded-full border-2 border-gray-200 bg-white px-8 py-3.5 text-sm font-bold text-gray-800 shadow-md transition hover:border-purple-200 hover:bg-purple-50/50 motion-safe:hover:scale-[1.02]"
            >
              Report Unsafe Area
            </Link>
          </div>
        </div>
      </div>

      {/* Floating nav pill — desktop / tablet */}
      <div className="absolute bottom-10 left-1/2 z-20 hidden -translate-x-1/2 rounded-full border border-gray-100 bg-white/95 px-2 py-2 shadow-float backdrop-blur-md md:flex md:items-center md:gap-1">
        <PillLink href="/" icon={HomeIco} label="Home" />
        <PillLink href="/map" icon={MapIco} label="Map" />
        <PillLink href="/report" icon={ReportIco} label="Report" />
        <PillLink href="/sos" icon={SosIco} label="SOS" danger />
      </div>
    </section>
  );
}

function PillLink({
  href,
  icon: Icon,
  label,
  danger,
}: {
  href: string;
  icon: FC<{ className?: string }>;
  label: string;
  danger?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`flex min-w-[4.5rem] flex-col items-center gap-1 rounded-full px-4 py-2 text-[11px] font-semibold transition hover:bg-gray-50 ${
        danger ? "text-red-600" : "text-gray-600"
      }`}
    >
      <Icon className="h-5 w-5" />
      {label}
    </Link>
  );
}

function HomeIco({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
    </svg>
  );
}

function MapIco({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 6.75V15m6-6v8.25m.503 3.498l4.875-2.437c.381-.19.622-.58.622-1.006V4.82c0-.836-.88-1.38-1.628-1.006l-3.869 1.934c-.317.159-.69.159-1.006 0L9.503 3.252a1.125 1.125 0 00-1.006 0L3.622 5.689C3.24 5.88 3 6.27 3 6.695V19.18c0 .836.88 1.38 1.628 1.006l3.869-1.934c.317-.159.69-.159 1.006 0l4.994 2.497c.317.158.69.158 1.006 0z" />
    </svg>
  );
}

function ReportIco({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
    </svg>
  );
}

function SosIco({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 2l2.4 7.4h7.6l-6 4.6 2.3 7-6.3-4.6-6.3 4.6 2.3-7-6-4.6h7.6z" />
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
