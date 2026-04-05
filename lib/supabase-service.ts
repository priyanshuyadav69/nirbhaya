import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseUrl } from "@/lib/env";

/**
 * Server-only client for maintenance (e.g. deleting expired rows). Bypasses RLS.
 * Set SUPABASE_SERVICE_ROLE_KEY in .env — never expose to the browser.
 */
export function getSupabaseService(): SupabaseClient | null {
  const url = getSupabaseUrl();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
