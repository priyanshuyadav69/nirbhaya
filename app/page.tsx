import type { ReactNode } from "react";
import Link from "next/link";
import { SiteShell } from "@/components/SiteShell";
import { LandingHero } from "@/components/LandingHero";
import { Card } from "@/components/Card";

export default function HomePage() {
  return (
    <SiteShell>
      <LandingHero />

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-2xl text-center animate-fade-up">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            Navigating Uncertainty
          </h2>
          <p className="mt-4 text-base leading-relaxed text-gray-600">
            Cities change by the hour. NIRBHAYA turns community signal into clarity so
            you can choose routes and times with confidence.
          </p>
        </div>
        <div className="mx-auto mt-12 grid max-w-5xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <UncertaintyCard
            title="Unsafe areas unknown"
            body="Hotspots stay invisible until someone speaks up — we surface them with care."
            icon={<QuestionIcon className="h-6 w-6 text-amber-700" />}
            tone="amber"
          />
          <UncertaintyCard
            title="Lack of real-time info"
            body="Static maps age fast. We weight recent reports so the picture matches now."
            icon={<ClockIcon className="h-6 w-6 text-orange-700" />}
            tone="orange"
          />
          <UncertaintyCard
            title="Delayed response"
            body="When seconds matter, one-tap SOS and live location shrink the gap."
            icon={<BoltIcon className="h-6 w-6 text-red-700" />}
            tone="red"
            className="sm:col-span-2 lg:col-span-1"
          />
        </div>
      </section>

      <section className="border-y border-gray-100 bg-white py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
          <div className="relative mx-auto w-full max-w-sm">
            <div className="relative aspect-[9/19] rounded-[2.5rem] border-[10px] border-gray-900 bg-gray-900 shadow-float ring-1 ring-gray-900/5">
              <div className="absolute left-1/2 top-2 h-6 w-24 -translate-x-1/2 rounded-full bg-gray-800" />
              <div className="absolute inset-3 flex flex-col overflow-hidden rounded-[1.75rem] bg-gradient-to-b from-purple-50 to-white">
                <div className="border-b border-purple-100 bg-white/90 px-4 py-3 text-center text-xs font-bold text-purple-800">
                  Report
                </div>
                <div className="flex-1 p-4">
                  <div className="h-32 rounded-xl bg-purple-100/80" />
                  <div className="mt-4 space-y-2">
                    <div className="h-3 w-3/4 rounded-full bg-gray-200" />
                    <div className="h-3 w-1/2 rounded-full bg-gray-200" />
                  </div>
                </div>
              </div>
            </div>
            <Card className="absolute -bottom-4 -right-2 max-w-[220px] border-purple-100 p-3 shadow-float sm:-right-6">
              <p className="text-[10px] font-bold uppercase tracking-wide text-purple-600">
                Active report
              </p>
              <p className="mt-1 text-xs font-medium text-gray-800">
                Community verified · Evening slot
              </p>
            </Card>
          </div>
          <div id="about" className="scroll-mt-24">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              Collective Protection
            </h2>
            <p className="mt-4 text-base leading-relaxed text-gray-600">
              Safety scales when many small actions add up. Here is how NIRBHAYA weaves
              them together.
            </p>
            <ol className="mt-10 space-y-8">
              <Step n="01" title="Community reports" body="Anonymous, precise pins describe risk by time and context." />
              <Step n="02" title="System generates heatmap" body="Signals aggregate into a calm visual layer you can plan with." />
              <Step n="03" title="Users plan safer routes" body="Compare paths by lighting, crowd, and score before you step out." />
            </ol>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <h2 className="text-center text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
          Safety Infrastructure
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-center text-base text-gray-600">
          Built for trust: transparent signals, privacy by design, and tools that stay
          calm under pressure.
        </p>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <InfraCard
            title="Heatmap"
            body="Visual intelligence showing relative safety scores by area and time."
            icon={<MapPinStack className="h-6 w-6 text-white" />}
          />
          <InfraCard
            title="Anonymous Reporting"
            body="Contribute without revealing identity. No account required."
            icon={<ShieldCheck className="h-6 w-6 text-white" />}
          />
          <InfraCard
            title="Safe Routes"
            body="Dynamic path suggestions that respect risk, distance, and time of day."
            icon={<RouteIcon className="h-6 w-6 text-white" />}
          />
          <InfraCard
            title="SOS Emergency"
            body="One-tap alert flow for contacts and authorities when you need it."
            icon={<SosStar className="h-6 w-6 text-red-600" />}
            danger
          />
        </div>
      </section>

      <section className="relative overflow-hidden bg-gradient-to-r from-purple-900 via-purple-700 to-purple-600 px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="pointer-events-none absolute -right-20 top-1/2 h-64 w-64 -translate-y-1/2 rounded-full border border-white/10 opacity-30" />
        <div className="pointer-events-none absolute right-10 top-8 text-white/10">
          <ShieldWatermark className="h-40 w-40" />
        </div>
        <div className="relative mx-auto max-w-3xl text-center">
          <h2 className="text-2xl font-bold text-white sm:text-3xl">
            Ready to navigate with confidence?
          </h2>
          <p className="mt-4 text-base text-purple-100 sm:text-lg">
            Join 50,000+ women who make their cities safer every single day.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <button
              type="button"
              className="w-full rounded-full bg-white px-8 py-3.5 text-sm font-bold text-purple-800 shadow-lg transition motion-safe:hover:scale-[1.02] sm:w-auto"
            >
              Download App
            </button>
            <Link
              href="/#about"
              className="w-full rounded-full border-2 border-white/80 px-8 py-3.5 text-sm font-bold text-white transition hover:bg-white/10 sm:w-auto"
            >
              Learn More
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-gray-200 bg-gray-100/80">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-lg font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-700 to-purple-500">
                NIRBHAYA
              </p>
              <p className="mt-3 text-sm leading-relaxed text-gray-600">
                Women-first safety intelligence — heatmaps, routes, and emergency tools
                in one calm experience.
              </p>
              <div className="mt-4 flex gap-3">
                <a
                  href="https://twitter.com"
                  className="rounded-full bg-white p-2 text-gray-500 shadow ring-1 ring-gray-100 hover:text-purple-700"
                  aria-label="Twitter"
                >
                  <TwitterIcon className="h-4 w-4" />
                </a>
                <a
                  href="https://nirbhaya.app"
                  className="rounded-full bg-white p-2 text-gray-500 shadow ring-1 ring-gray-100 hover:text-purple-700"
                  aria-label="Website"
                >
                  <GlobeIcon className="h-4 w-4" />
                </a>
              </div>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-gray-400">
                Platform
              </p>
              <ul className="mt-4 space-y-2 text-sm text-gray-600">
                <li>
                  <Link href="/map" className="hover:text-purple-700">
                    Safety Map
                  </Link>
                </li>
                <li>
                  <Link href="/map" className="hover:text-purple-700">
                    Heatmap Data
                  </Link>
                </li>
                <li>
                  <Link href="/report" className="hover:text-purple-700">
                    Anonymous Portal
                  </Link>
                </li>
                <li>
                  <a href="/#about" className="hover:text-purple-700">
                    Community Guidelines
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-gray-400">
                Project
              </p>
              <ul className="mt-4 space-y-2 text-sm text-gray-600">
                <li>
                  <a href="/#about" className="hover:text-purple-700">
                    About
                  </a>
                </li>
                <li>
                  <a href="/#privacy" className="hover:text-purple-700">
                    Privacy
                  </a>
                </li>
                <li>
                  <a href="/#contact" className="hover:text-purple-700">
                    Contact
                  </a>
                </li>
                <li>
                  <a href="/#press" className="hover:text-purple-700">
                    Press Kit
                  </a>
                </li>
              </ul>
            </div>
            <div className="sm:col-span-2 lg:col-span-1" />
          </div>
          <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-gray-200 pt-8 text-xs text-gray-500 sm:flex-row">
            <p>© {new Date().getFullYear()} NIRBHAYA. All rights reserved.</p>
            <div className="flex gap-6">
              <a href="/#terms" className="hover:text-purple-700">
                Terms of Use
              </a>
              <a href="/#data" className="hover:text-purple-700">
                Data Sovereignty
              </a>
            </div>
          </div>
        </div>
      </footer>
    </SiteShell>
  );
}

function UncertaintyCard({
  title,
  body,
  icon,
  tone,
  className = "",
}: {
  title: string;
  body: string;
  icon: ReactNode;
  tone: "amber" | "orange" | "red";
  className?: string;
}) {
  const ring = {
    amber: "bg-amber-100 text-amber-800 ring-amber-200/80",
    orange: "bg-orange-100 text-orange-800 ring-orange-200/80",
    red: "bg-red-100 text-red-800 ring-red-200/80",
  }[tone];
  return (
    <Card className={`p-6 transition motion-safe:hover:-translate-y-0.5 ${className}`}>
      <div
        className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ring-1 ${ring}`}
      >
        {icon}
      </div>
      <h3 className="mt-4 text-lg font-bold text-gray-900">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-gray-600">{body}</p>
    </Card>
  );
}

function Step({ n, title, body }: { n: string; title: string; body: string }) {
  return (
    <li className="flex gap-4">
      <span className="text-4xl font-extrabold leading-none text-gray-200">{n}</span>
      <div>
        <h3 className="text-lg font-bold text-gray-900">{title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-gray-600">{body}</p>
      </div>
    </li>
  );
}

function InfraCard({
  title,
  body,
  icon,
  danger,
}: {
  title: string;
  body: string;
  icon: ReactNode;
  danger?: boolean;
}) {
  return (
    <Card
      className={`p-5 ${danger ? "border-red-100 bg-red-50/40" : ""}`}
    >
      <div
        className={`inline-flex h-12 w-12 items-center justify-center rounded-xl ${
          danger ? "bg-red-100 ring-1 ring-red-200" : "bg-gradient-primary ring-1 ring-purple-300/30"
        }`}
      >
        {icon}
      </div>
      <h3 className="mt-4 font-bold text-gray-900">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-gray-600">{body}</p>
    </Card>
  );
}

function QuestionIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5.25h.008v.008H12v-.008z" />
    </svg>
  );
}

function ClockIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

function BoltIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
    </svg>
  );
}

function MapPinStack({ className }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden>
      <path fillRule="evenodd" d="M11.54 22.351l.07.04.028.016a.76.76 0 00.723 0l.028-.015.071-.041a16.975 16.975 0 001.144-.742 19.58 19.58 0 002.683-2.282c1.944-1.99 3.963-4.98 3.963-8.827a8.25 8.25 0 00-16.5 0c0 3.846 2.02 6.837 3.963 8.827a19.58 19.58 0 002.682 2.282 16.975 16.975 0 001.145.742zM12 13.5a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
    </svg>
  );
}

function ShieldCheck({ className }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden>
      <path fillRule="evenodd" d="M12.516 2.17a.75.75 0 00-1.032 0 11.209 11.209 0 01-7.877 3.08.75.75 0 00-.722.515A12.74 12.74 0 002.25 9.75c0 5.942 4.064 10.933 9.563 12.348a.749.749 0 00.374 0c5.499-1.415 9.563-6.406 9.563-12.348 0-1.39-.223-2.73-.635-3.985a.75.75 0 00-.722-.516l-.143.001c-2.996 0-5.717-1.17-7.734-3.08zm3.536 9.464a.75.75 0 10-1.415-.492L9.253 9.855a.75.75 0 10-.67 1.342l5.193 2.581a.75.75 0 001.415-.492l-1.402-5.582z" clipRule="evenodd" />
    </svg>
  );
}

function RouteIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden>
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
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

function ShieldWatermark({ className }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden>
      <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z" />
    </svg>
  );
}

function TwitterIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function GlobeIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
    </svg>
  );
}
