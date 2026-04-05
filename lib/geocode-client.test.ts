import { afterEach, describe, expect, it, vi } from "vitest";
import { resolveRouteEndpoint } from "./geocode-client";

describe("resolveRouteEndpoint", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("Test 1 flow: geocodes when query has 2+ chars (mocked Nominatim proxy)", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ lat: 28.6139, lng: 77.209, label: "Delhi" }),
      })
    );
    const r = await resolveRouteEndpoint("Delhi, India", "", "", "source");
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.point.lat).toBeCloseTo(28.6139, 3);
      expect(r.point.lng).toBeCloseTo(77.209, 3);
    }
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining("/api/geocode?q=")
    );
  });

  it("uses lat/lng when place name is empty", async () => {
    const r = await resolveRouteEndpoint("", "19.076", "72.8777", "source");
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.point.lat).toBeCloseTo(19.076, 3);
      expect(r.point.lng).toBeCloseTo(72.8777, 3);
    }
  });

  it("returns error when name empty and coords invalid", async () => {
    const r = await resolveRouteEndpoint("", "", "", "destination");
    expect(r.ok).toBe(false);
  });
});
