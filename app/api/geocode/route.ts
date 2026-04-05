import { NextResponse } from "next/server";

/**
 * Server-side Nominatim proxy (required User-Agent; avoids browser CORS).
 * https://operations.osmfoundation.org/policies/nominatim/
 */
export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q")?.trim();
  if (!q || q.length < 2) {
    return NextResponse.json(
      { error: "Query must be at least 2 characters" },
      { status: 400 }
    );
  }

  try {
    const url = new URL("https://nominatim.openstreetmap.org/search");
    url.searchParams.set("format", "json");
    url.searchParams.set("limit", "1");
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
        { error: "Geocoding service unavailable" },
        { status: 502 }
      );
    }

    const data = (await res.json()) as {
      lat?: string;
      lon?: string;
      display_name?: string;
    }[];

    const hit = Array.isArray(data) ? data[0] : null;
    if (!hit?.lat || !hit?.lon) {
      return NextResponse.json({ error: "No results found" }, { status: 404 });
    }

    return NextResponse.json({
      lat: parseFloat(hit.lat),
      lng: parseFloat(hit.lon),
      label: hit.display_name ?? q,
    });
  } catch {
    return NextResponse.json({ error: "Geocoding failed" }, { status: 502 });
  }
}
