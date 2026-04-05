import type { TimeSlot } from "@/types";

export type TimeFilterValue = TimeSlot | "all";

const OPTIONS: { value: TimeFilterValue; label: string }[] = [
  { value: "all", label: "All day" },
  { value: "morning", label: "Morning" },
  { value: "evening", label: "Evening" },
  { value: "night", label: "Night" },
];

export function TimeFilter({
  value,
  onChange,
  disabled,
}: {
  value: TimeFilterValue;
  onChange: (v: TimeFilterValue) => void;
  disabled?: boolean;
}) {
  return (
    <div
      className="flex flex-wrap gap-1 rounded-xl border border-nirbhaya-border bg-nirbhaya-surface/95 p-1 shadow-lg backdrop-blur-sm"
      role="group"
      aria-label="Time of day filter"
    >
      {OPTIONS.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            disabled={disabled}
            onClick={() => onChange(opt.value)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/80 disabled:opacity-50 ${
              active
                ? "bg-blue-600 text-white shadow-md"
                : "text-slate-300 hover:bg-white/5"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
