"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { ResolvedPlace } from "@/types/places";

export type SuggestHit = {
  id: string;
  label: string;
  lat: number;
  lng: number;
};

async function fetchSuggestions(q: string): Promise<SuggestHit[]> {
  const query = q.trim();
  if (query.length < 2) return [];
  const res = await fetch(
    `/api/geocode/suggest?q=${encodeURIComponent(query)}`
  );
  const data = (await res.json()) as {
    results?: SuggestHit[];
    error?: string;
  };
  if (!res.ok) return [];
  return data.results ?? [];
}

type LocationSearchInputProps = {
  /** Accessible label (visually hidden prefix). */
  fieldLabel: string;
  placeholder?: string;
  value: ResolvedPlace | null;
  onChange: (place: ResolvedPlace | null) => void;
  disabled?: boolean;
  className?: string;
};

/**
 * Nominatim-backed search with dropdown; coordinates stay internal after selection.
 */
export function LocationSearchInput({
  fieldLabel,
  placeholder = "Search place…",
  value,
  onChange,
  disabled = false,
  className = "",
}: LocationSearchInputProps) {
  const listId = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState(value?.label ?? "");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [options, setOptions] = useState<SuggestHit[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);

  useEffect(() => {
    if (!open) setDraft(value?.label ?? "");
  }, [value?.label, value?.lat, value?.lng, open]);

  useEffect(() => {
    if (!open || draft.trim().length < 2) {
      setOptions([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const t = window.setTimeout(() => {
      void fetchSuggestions(draft)
        .then(setOptions)
        .catch(() => setOptions([]))
        .finally(() => setLoading(false));
    }, 320);
    return () => window.clearTimeout(t);
  }, [draft, open]);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const selectHit = useCallback(
    (hit: SuggestHit) => {
      onChange({ label: hit.label, lat: hit.lat, lng: hit.lng });
      setDraft(hit.label);
      setOpen(false);
      setActiveIndex(-1);
    },
    [onChange]
  );

  const clear = useCallback(() => {
    onChange(null);
    setDraft("");
    setOptions([]);
    setOpen(false);
  }, [onChange]);

  return (
    <div ref={wrapRef} className={`relative ${className}`}>
      <label className="sr-only" htmlFor={`${listId}-input`}>
        {fieldLabel}
      </label>
      <div className="flex gap-2">
        <input
          id={`${listId}-input`}
          type="search"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          autoComplete="off"
          disabled={disabled}
          value={draft}
          placeholder={placeholder}
          onChange={(e) => {
            setDraft(e.target.value);
            setOpen(true);
            setActiveIndex(-1);
            if (value) onChange(null);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (!open && (e.key === "ArrowDown" || e.key === "Enter")) {
              setOpen(true);
              return;
            }
            if (e.key === "Escape") {
              setOpen(false);
              return;
            }
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActiveIndex((i) =>
                options.length ? Math.min(i + 1, options.length - 1) : -1
              );
            }
            if (e.key === "ArrowUp") {
              e.preventDefault();
              setActiveIndex((i) => (i <= 0 ? -1 : i - 1));
            }
            if (e.key === "Enter" && activeIndex >= 0 && options[activeIndex]) {
              e.preventDefault();
              selectHit(options[activeIndex]);
            }
          }}
          className="min-w-0 flex-1 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 disabled:opacity-50"
        />
        {value && (
          <button
            type="button"
            disabled={disabled}
            onClick={clear}
            className="shrink-0 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
          >
            Clear
          </button>
        )}
      </div>

      {open && (draft.trim().length >= 2 || options.length > 0) && (
        <ul
          id={listId}
          role="listbox"
          className="absolute left-0 right-0 top-full z-[1200] mt-1 max-h-56 overflow-auto rounded-xl border border-gray-200 bg-white py-1 shadow-xl"
        >
          {loading && (
            <li className="px-3 py-2 text-xs text-gray-500">Searching…</li>
          )}
          {!loading && options.length === 0 && draft.trim().length >= 2 && (
            <li className="px-3 py-2 text-xs text-gray-500">No matches</li>
          )}
          {options.map((hit, idx) => (
            <li key={hit.id} role="presentation">
              <button
                type="button"
                role="option"
                aria-selected={activeIndex === idx}
                className={`w-full px-3 py-2 text-left text-xs leading-snug text-gray-800 hover:bg-purple-50 ${
                  activeIndex === idx ? "bg-purple-50" : ""
                }`}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => selectHit(hit)}
              >
                {hit.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
