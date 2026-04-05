"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/", label: "Home", icon: HomeIcon },
  { href: "/map", label: "Map", icon: MapIcon },
  { href: "/report", label: "Report", icon: ReportIcon },
  { href: "/sos", label: "SOS", icon: SosIcon, danger: true },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-gray-200/90 bg-white/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 shadow-[0_-4px_24px_rgba(0,0,0,0.06)] backdrop-blur-lg md:hidden"
      aria-label="Mobile navigation"
    >
      <div className="mx-auto flex max-w-lg justify-around">
        {items.map(({ href, label, icon: Icon, danger }) => {
          const active =
            href === "/"
              ? pathname === "/"
              : pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              className={`flex min-w-[4rem] flex-col items-center gap-0.5 rounded-2xl px-3 py-2 text-[10px] font-semibold transition motion-safe:active:scale-95 ${
                danger
                  ? active
                    ? "text-red-600"
                    : "text-red-500"
                  : active
                    ? "text-purple-700"
                    : "text-gray-500"
              }`}
            >
              <span
                className={`flex h-10 w-10 items-center justify-center rounded-full transition ${
                  danger
                    ? active
                      ? "bg-red-100"
                      : "bg-red-50"
                    : active
                      ? "bg-purple-100"
                      : "bg-gray-100"
                }`}
              >
                <Icon className="h-5 w-5" active={active} danger={danger} />
              </span>
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

function HomeIcon({
  className,
  active,
}: {
  className?: string;
  active?: boolean;
  danger?: boolean;
}) {
  return (
    <svg
      className={className}
      fill={active ? "currentColor" : "none"}
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"
      />
    </svg>
  );
}

function MapIcon({
  className,
  active,
}: {
  className?: string;
  active?: boolean;
  danger?: boolean;
}) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 6.75V15m6-6v8.25m.503 3.498l4.875-2.437c.381-.19.622-.58.622-1.006V4.82c0-.836-.88-1.38-1.628-1.006l-3.869 1.934c-.317.159-.69.159-1.006 0L9.503 3.252a1.125 1.125 0 00-1.006 0L3.622 5.689C3.24 5.88 3 6.27 3 6.695V19.18c0 .836.88 1.38 1.628 1.006l3.869-1.934c.317-.159.69-.159 1.006 0l4.994 2.497c.317.158.69.158 1.006 0z"
      />
    </svg>
  );
}

function ReportIcon({
  className,
  active,
}: {
  className?: string;
  active?: boolean;
  danger?: boolean;
}) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
      />
    </svg>
  );
}

function SosIcon({
  className,
  danger,
}: {
  className?: string;
  active?: boolean;
  danger?: boolean;
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M12 2l2.4 7.4h7.6l-6 4.6 2.3 7-6.3-4.6-6.3 4.6 2.3-7-6-4.6h7.6z" />
    </svg>
  );
}
