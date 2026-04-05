import Link from "next/link";
import { SiteShell } from "@/components/SiteShell";
import { ReportScreen } from "@/components/ReportScreen";

export default function ReportPage() {
  return (
    <SiteShell>
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        <header className="mb-8 max-w-2xl animate-fade-up">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            Report an Unsafe Area
          </h1>
          <p className="mt-3 text-base leading-relaxed text-gray-600">
            Your report helps create a safer environment for everyone. Share what you
            know about locations that feel unsafe — every contribution strengthens the
            heatmap.
          </p>
        </header>

        <ReportScreen />

        <p className="mt-10 text-center text-sm text-gray-500 lg:hidden">
          Need immediate help?{" "}
          <Link href="/sos" className="font-semibold text-red-600 underline-offset-2 hover:underline">
            Open SOS
          </Link>
        </p>
      </div>
    </SiteShell>
  );
}
