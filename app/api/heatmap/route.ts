import { NextResponse } from "next/server";
import { deleteOldReports, fetchReports } from "@/lib/reports-service";
import { filterReportsByTimeSlot } from "@/lib/mock-data";
import { buildHeatmapClusters } from "@/lib/risk";
import type { TimeSlot } from "@/types";

const SLOTS: (TimeSlot | "all")[] = ["all", "morning", "evening", "night"];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const slot = searchParams.get("time_slot") ?? "all";
  if (!SLOTS.includes(slot as TimeSlot | "all")) {
    return NextResponse.json(
      { error: "time_slot must be all, morning, evening, or night" },
      { status: 400 }
    );
  }

  await deleteOldReports();
  const all = await fetchReports();
  const filtered = filterReportsByTimeSlot(all, slot as TimeSlot | "all");
  const clusters = buildHeatmapClusters(filtered);
  return NextResponse.json({ clusters, meta: { time_slot: slot, count: filtered.length } });
}
