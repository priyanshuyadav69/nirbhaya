import { NextResponse } from "next/server";

const MAX = 8;

/**
 * Nominatim search suggestions (server proxy — User-Agent + no browser CORS).
 */
export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q")?.trim();
  if (!q || q.length < 2) {
    return NextResponse.json(
      { error: "Query must be at least 2 characters", results: [] },
      { status: 400 }
    );
  }

  try {
    const url = new URL("https://nominatim.openstreetmap.org/search");
    url.searchParams.set("format", "json");
    url.searchParams.set("limit", String(MAX));
    url.searchParams.set("q", q);

    const res = await fetch(url.toString(), {
      headers: {
        Accept: "application/json",
        "User-Agent": "NIRBHAYA-SafetyApp/1.0 (education demo)",
      },
      next: { revalidate: 0 },
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: "Geocoding service unavailable", results: [] },
        { status: 502 }
      );
    }

    const data = (await res.json()) as {
      lat?: string;
      lon?: string;
      display_name?: string;
      place_id?: number;
    }[];

    const results = (Array.isArray(data) ? data : []).map((hit, i) => ({
      id: String(hit.place_id ?? `${hit.lat}-${hit.lon}-${i}`),
      label: hit.display_name ?? q,
      lat: hit.lat != null ? parseFloat(hit.lat) : NaN,
      lng: hit.lon != null ? parseFloat(hit.lon) : NaN,
    })).filter(
      (r) =>
        Number.isFinite(r.lat) &&
        Number.isFinite(r.lng) &&
        Math.abs(r.lat) <= 90 &&
        Math.abs(r.lng) <= 180
    );

    return NextResponse.json({ results });
  } catch {
    return NextResponse.json(
      { error: "Geocoding failed", results: [] },
      { status: 502 }
    );
  }
}
