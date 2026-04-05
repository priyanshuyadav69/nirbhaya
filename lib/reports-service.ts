import { MOCK_REPORTS } from "@/lib/mock-data";
import { isSupabaseConfigured } from "@/lib/env";
import {
  deleteExpiredReportsFromDb,
  fetchReportsFromDb,
  insertReportDb,
  type InsertReportInput,
} from "@/lib/supabase";
import { REPORT_RETENTION_DAYS } from "@/lib/reports-constants";
import type { SafetyReport } from "@/types";

export { formatTime, formatLocalClock, formatTimeWithSlot } from "@/lib/time-format";
export type { InsertReportInput } from "@/lib/supabase";

let memoryReports: SafetyReport[] = MOCK_REPORTS.map((r) => ({ ...r }));

function pruneMemoryReports(): void {
  const min = Date.now() - REPORT_RETENTION_DAYS * 86400000;
  memoryReports = memoryReports.filter(
    (r) => new Date(r.created_at).getTime() >= min
  );
}

/**
 * Removes expired rows when service role is configured; always safe to call from API routes.
 */
export async function deleteOldReports(): Promise<void> {
  if (isSupabaseConfigured()) {
    await deleteExpiredReportsFromDb();
    return;
  }
  pruneMemoryReports();
}

/** Fetches reports within retention window (DB query or in-memory list after prune). */
export async function fetchReports(): Promise<SafetyReport[]> {
  if (isSupabaseConfigured()) {
    return fetchReportsFromDb();
  }
  pruneMemoryReports();
  return [...memoryReports];
}

export async function getReports(): Promise<SafetyReport[]> {
  return fetchReports();
}

export async function createReport(
  input: InsertReportInput
): Promise<
  { ok: true; report: SafetyReport } | { ok: false; error: string }
> {
  if (isSupabaseConfigured()) {
    return insertReportDb(input);
  }
  pruneMemoryReports();
  const id =
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `local-${Date.now()}`;
  const row: SafetyReport = {
    id,
    latitude: input.latitude,
    longitude: input.longitude,
    location_name: input.location_name,
    incident_type: input.incident_type,
    severity: input.severity,
    time_slot: input.time_slot,
    description: input.description,
    created_at: new Date().toISOString(),
  };
  memoryReports = [row, ...memoryReports];
  return { ok: true, report: row };
}
