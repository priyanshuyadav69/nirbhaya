import { describe, expect, it } from "vitest";
import { formatLocalClock, formatTime } from "./time-format";

describe("formatTime", () => {
  it("shows minutes ago for recent times", () => {
    const now = Date.parse("2026-04-04T12:00:00.000Z");
    const t = "2026-04-04T11:30:00.000Z";
    expect(formatTime(t, now)).toMatch(/30 minutes ago/);
  });

  it("shows yesterday with clock", () => {
    const now = Date.parse("2026-04-04T12:00:00.000Z");
    const t = "2026-04-03T10:00:00.000Z";
    expect(formatTime(t, now)).toMatch(/^Yesterday at /);
  });
});

describe("formatLocalClock", () => {
  it("returns a non-empty string for valid ISO", () => {
    const s = formatLocalClock("2026-04-04T15:30:00.000Z");
    expect(s.length).toBeGreaterThan(0);
    expect(s).not.toBe("—");
  });
});
