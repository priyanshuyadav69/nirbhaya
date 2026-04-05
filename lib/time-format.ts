import type { TimeSlot } from "@/types";

const SLOT_LABEL: Record<TimeSlot, string> = {
  morning: "Morning",
  evening: "Evening",
  night: "Night",
};

/**
 * Clock time in the user's locale, e.g. "7:30 PM".
 */
export function formatLocalClock(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

/**
 * Relative / friendly phrasing: "2 hours ago", "Yesterday at 8 PM", "3 days ago".
 */
export function formatTime(iso: string, nowMs: number = Date.now()): string {
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return "—";
  const diffMs = Math.max(0, nowMs - t);
  const sec = Math.floor(diffMs / 1000);
  if (sec < 45) return "Just now";
  const min = Math.floor(sec / 60);
  if (min < 60) {
    return `${min} minute${min === 1 ? "" : "s"} ago`;
  }
  const hr = Math.floor(min / 60);
  if (hr < 24) {
    return `${hr} hour${hr === 1 ? "" : "s"} ago`;
  }
  const day = Math.floor(hr / 24);
  if (day === 1) {
    return `Yesterday at ${formatLocalClock(iso)}`;
  }
  if (day < 14) {
    return `${day} days ago`;
  }
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function timeSlotLabel(slot: TimeSlot): string {
  return SLOT_LABEL[slot];
}

/**
 * e.g. "7:30 PM (Evening)" for popups.
 */
export function formatTimeWithSlot(iso: string, timeSlot: TimeSlot): string {
  return `${formatLocalClock(iso)} (${timeSlotLabel(timeSlot)})`;
}
