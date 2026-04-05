"use client";

import type { FC } from "react";
import type { TimeSlot } from "@/types";

const OPTIONS: {
  value: TimeSlot;
  label: string;
  Icon: FC<{ className?: string }>;
}[] = [
  {
    value: "morning",
    label: "Morning",
    Icon: SunIcon,
  },
  {
    value: "evening",
    label: "Evening",
    Icon: SunsetIcon,
  },
  {
    value: "night",
    label: "Night",
    Icon: MoonIcon,
  },
];

type FilterToggleProps = {
  value: TimeSlot;
  onChange: (v: TimeSlot) => void;
  disabled?: boolean;
  layout?: "vertical" | "horizontal";
  title?: string;
  subtitle?: string;
};

export function FilterToggle({
  value,
  onChange,
  disabled,
  layout = "vertical",
  title = "Safety Filters",
  subtitle = "Adjust time of day",
}: FilterToggleProps) {
  const isVertical = layout === "vertical";

  return (
    <div
      className={`glass-panel rounded-3xl p-3 shadow-xl ${
        isVertical ? "flex flex-col items-center gap-1" : "flex flex-row flex-wrap items-center gap-2"
      }`}
      role="group"
      aria-label="Time of day filter"
    >
      {title && isVertical && (
        <p className="mb-1 w-full text-center text-[10px] font-bold uppercase tracking-wider text-gray-500">
          {title}
        </p>
      )}
      {subtitle && isVertical && (
        <p className="mb-2 w-full text-center text-[11px] text-gray-400">{subtitle}</p>
      )}
      {OPTIONS.map(({ value: v, label, Icon }) => {
        const active = value === v;
        return (
          <button
            key={v}
            type="button"
            disabled={disabled}
            onClick={() => onChange(v)}
            title={label}
            className={`flex items-center justify-center gap-2 rounded-2xl font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-2 disabled:opacity-50 motion-safe:hover:scale-[1.02] motion-safe:active:scale-[0.98] ${
              isVertical ? "h-12 w-12 flex-col p-0" : "px-4 py-2.5 text-sm"
            } ${
              active
                ? "bg-white text-purple-700 shadow-md ring-1 ring-purple-200"
                : "text-gray-500 hover:bg-white/60"
            }`}
          >
            <Icon className={isVertical ? "h-5 w-5" : "h-5 w-5"} />
            {!isVertical && <span>{label}</span>}
          </button>
        );
      })}
    </div>
  );
}

function SunIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden>
      <path d="M12 2.25a.75.75 0 01.75.75v2.25a.75.75 0 01-1.5 0V3a.75.75 0 01.75-.75zM7.5 12a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM18.894 6.166a.75.75 0 00-1.06-1.06l-1.591 1.59a.75.75 0 101.06 1.061l1.591-1.59zM21.75 12a.75.75 0 01-.75.75h-2.25a.75.75 0 010-1.5H21a.75.75 0 01.75.75zM17.834 18.894a.75.75 0 001.06-1.06l-1.59-1.591a.75.75 0 10-1.061 1.06l1.59 1.591zM12 18a.75.75 0 01.75.75V21a.75.75 0 01-1.5 0v-2.25A.75.75 0 0112 18zM7.758 17.303a.75.75 0 00-1.061-1.06l-1.591 1.59a.75.75 0 001.06 1.061l1.591-1.59zM6 12a.75.75 0 01-.75.75H3a.75.75 0 010-1.5h2.25A.75.75 0 016 12zM6.697 7.757a.75.75 0 001.06-1.06l-1.59-1.591a.75.75 0 10-1.061 1.06l1.59 1.591z" />
    </svg>
  );
}

function SunsetIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden>
      <path d="M9.75 3.75A.75.75 0 0110.5 3h3a.75.75 0 010 1.5h-3a.75.75 0 01-.75-.75zM6.697 6.697a.75.75 0 00-1.06 0L4.046 8.288a.75.75 0 101.06 1.061L6.697 7.757a.75.75 0 000-1.06zM3 12a.75.75 0 01.75-.75h1.5a.75.75 0 010 1.5H3.75A.75.75 0 013 12zm12.75 6.75a.75.75 0 00-1.5 0v1.5a.75.75 0 001.5 0v-1.5zm-9-3a.75.75 0 00-.75.75v1.5a.75.75 0 001.5 0v-1.5a.75.75 0 00-.75-.75zM12 15a3 3 0 100-6 3 3 0 000 6zm-7.5 3.75a.75.75 0 00-1.5 0v.375c0 .621.504 1.125 1.125 1.125h15.75c.621 0 1.125-.504 1.125-1.125V18.75a.75.75 0 00-1.5 0v.375H4.5v-.375z" />
    </svg>
  );
}

function MoonIcon({ className }: { className?: string }) {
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
