import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "./env";
import type { SafetyReport } from "@/types";

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (client) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  client = createClient(url, key);
  return client;
}

export async function fetchReportsFromDb(): Promise<SafetyReport[]> {
  const sb = getSupabase();
  if (!sb) return [];
  const { data, error } = await sb
    .from("reports")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) {
    console.error("[supabase] fetch reports", error.message);
    return [];
  }
  return (data ?? []) as SafetyReport[];
}

export async function insertReportDb(
  row: Omit<SafetyReport, "id" | "created_at">
): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  const sb = getSupabase();
  if (!sb) return { ok: false, error: "Database not configured" };
  const { data, error } = await sb
    .from("reports")
    .insert({
      latitude: row.latitude,
      longitude: row.longitude,
      incident_type: row.incident_type,
      severity: row.severity,
      time_slot: row.time_slot,
      notes: row.notes,
    })
    .select("id")
    .single();
  if (error) return { ok: false, error: error.message };
  return { ok: true, id: data.id as string };
}
