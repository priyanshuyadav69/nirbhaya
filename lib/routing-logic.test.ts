/**
 * QA scenarios (manual + automated):
 *
 * Test 1 — Delhi → Noida (names): enter "Delhi, India" and "Noida, India", submit.
 *   Expected: geocode resolves two distinct points; route polyline between them.
 *
 * Test 2 — Mumbai → Pune (names): enter "Mumbai, India" and "Pune, India", submit.
 *   Expected: different coordinates vs Test 1; different path on map.
 *
 * Test 3 — Same source & destination: same name or coordinates within ~80 m.
 *   Expected: validation error, no route API call (client blocks).
 *
 * Test 4 — Empty: clear all fields, submit.
 *   Expected: validation error from resolveRouteEndpoint (no coords, no query).
 */
import { describe, expect, it } from "vitest";
import {
  haversineMeters,
  isSameLocation,
  parseLatLngPair,
  shouldGeocodeQuery,
  validateRouteEndpoints,
} from "./routing-logic";

describe("parseLatLngPair (Test 4 — empty / invalid)", () => {
  it("returns null for empty strings", () => {
    expect(parseLatLngPair("", "")).toBeNull();
  });
  it("returns null for non-numeric", () => {
    expect(parseLatLngPair("abc", "77")).toBeNull();
  });
  it("parses Delhi-ish coordinates", () => {
    const p = parseLatLngPair("28.6139", "77.209");
    expect(p).toEqual({ lat: 28.6139, lng: 77.209 });
  });
});

describe("shouldGeocodeQuery", () => {
  it("false for empty or 1 character", () => {
    expect(shouldGeocodeQuery("")).toBe(false);
    expect(shouldGeocodeQuery("D")).toBe(false);
  });
  it("true for 2+ characters", () => {
    expect(shouldGeocodeQuery("Delhi")).toBe(true);
  });
});

describe("validateRouteEndpoints (Test 3 — same point)", () => {
  it("rejects identical coordinates", () => {
    const p = { lat: 28.5, lng: 77.3 };
    const r = validateRouteEndpoints(p, p);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/same/i);
  });
  it("rejects very close coordinates", () => {
    const a = { lat: 28.6139, lng: 77.209 };
    const b = { lat: 28.613901, lng: 77.209001 };
    expect(isSameLocation(a, b, 80)).toBe(true);
    expect(validateRouteEndpoints(a, b).ok).toBe(false);
  });
});

describe("haversineMeters (Test 1 vs 2 — different cities are far apart)", () => {
  it("Delhi center vs Noida approx > 10 km", () => {
    const delhi = { lat: 28.6139, lng: 77.209 };
    const noida = { lat: 28.5355, lng: 77.391 };
    expect(haversineMeters(delhi, noida)).toBeGreaterThan(10_000);
  });
  it("Mumbai vs Pune > 80 km", () => {
    const mumbai = { lat: 19.076, lng: 72.8777 };
    const pune = { lat: 18.5204, lng: 73.8567 };
    expect(haversineMeters(mumbai, pune)).toBeGreaterThan(80_000);
  });
});
