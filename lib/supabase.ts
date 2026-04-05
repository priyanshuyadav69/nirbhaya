import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseAnonKey, getSupabaseUrl, isSupabaseConfigured } from "./env";
import {
  REPORT_RETENTION_DAYS,
} from "@/lib/reports-constants";
import type { IncidentType, SafetyReport, TimeSlot } from "@/types";
import { getSupabaseService } from "@/lib/supabase-service";

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (client) return client;
  const url = getSupabaseUrl()!;
  const key = getSupabaseAnonKey()!;
  client = createClient(url, key);
  return client;
}

type DbReportRow = {
  id: string;
  latitude: number;
  longitude: number;
  location_name?: string | null;
  incident_type: string;
  severity: number;
  time_slot: string;
  description?: string | null;
  notes?: string | null;
  created_at: string;
};

export function mapDbRowToSafetyReport(row: DbReportRow): SafetyReport {
  const desc =
    row.description != null && row.description !== ""
      ? row.description
      : row.notes != null && row.notes !== ""
        ? row.notes
        : null;
  return {
    id: row.id,
    latitude: row.latitude,
    longitude: row.longitude,
    location_name:
      row.location_name != null && String(row.location_name).trim() !== ""
        ? String(row.location_name)
        : null,
    incident_type: row.incident_type as IncidentType,
    severity: row.severity,
    time_slot: row.time_slot as TimeSlot,
    description: desc,
    created_at: row.created_at,
  };
}

function retentionCutoffIso(): string {
  const ms = Date.now() - REPORT_RETENTION_DAYS * 86400000;
  return new Date(ms).toISOString();
}

export async function fetchReportsFromDb(): Promise<SafetyReport[]> {
  const sb = getSupabase();
  if (!sb) return [];
  const { data, error } = await sb
    .from("reports")
    .select("*")
    .gte("created_at", retentionCutoffIso())
    .order("created_at", { ascending: false });
  if (error) {
    console.error("[supabase] fetch reports", error.message);
    return [];
  }
  return (data as DbReportRow[]).map(mapDbRowToSafetyReport);
}

export type InsertReportInput = {
  latitude: number;
  longitude: number;
  location_name: string | null;
  incident_type: IncidentType;
  severity: number;
  time_slot: TimeSlot;
  description: string | null;
};

export async function insertReportDb(
  row: InsertReportInput
): Promise<{ ok: true; report: SafetyReport } | { ok: false; error: string }> {
  const sb = getSupabase();
  if (!sb) return { ok: false, error: "Database not configured" };
  const { data, error } = await sb
    .from("reports")
    .insert({
      latitude: row.latitude,
      longitude: row.longitude,
      location_name: row.location_name,
      incident_type: row.incident_type,
      severity: row.severity,
      time_slot: row.time_slot,
      description: row.description,
    })
    .select("*")
    .single();
  if (error) return { ok: false, error: error.message };
  return { ok: true, report: mapDbRowToSafetyReport(data as DbReportRow) };
}

/**
 * Hard-delete expired rows (server + service role). Returns rows removed, or 0 if skipped.
 */
export async function deleteExpiredReportsFromDb(): Promise<number> {
  const sb = getSupabaseService();
  if (!sb) return 0;
  const cutoff = retentionCutoffIso();
  const { data, error } = await sb
    .from("reports")
    .delete()
    .lt("created_at", cutoff)
    .select("id");
  if (error) {
    console.error("[supabase] delete expired reports", error.message);
    return 0;
  }
  return Array.isArray(data) ? data.length : 0;
}
