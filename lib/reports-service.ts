import { MOCK_REPORTS } from "@/lib/mock-data";
import { isSupabaseConfigured } from "@/lib/env";
import { fetchReportsFromDb, insertReportDb } from "@/lib/supabase";
import type { IncidentType, SafetyReport, TimeSlot } from "@/types";

let memoryReports: SafetyReport[] = MOCK_REPORTS.map((r) => ({ ...r }));

export async function getReports(): Promise<SafetyReport[]> {
  if (isSupabaseConfigured()) {
    return fetchReportsFromDb();
  }
  return [...memoryReports];
}

export async function createReport(input: {
  latitude: number;
  longitude: number;
  incident_type: IncidentType;
  severity: number;
  time_slot: TimeSlot;
  notes: string | null;
}): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  if (isSupabaseConfigured()) {
    return insertReportDb(input);
  }
  const id =
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `local-${Date.now()}`;
  const row: SafetyReport = {
    id,
    ...input,
    created_at: new Date().toISOString(),
  };
  memoryReports = [row, ...memoryReports];
  return { ok: true, id };
}
