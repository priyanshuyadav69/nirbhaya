export function getSupabaseUrl(): string | undefined {
  const a = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const b = process.env.SUPABASE_URL?.trim();
  return a || b || undefined;
}

export function getSupabaseAnonKey(): string | undefined {
  const a = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  const b = process.env.SUPABASE_ANON_KEY?.trim();
  return a || b || undefined;
}

export function isSupabaseConfigured(): boolean {
  return Boolean(getSupabaseUrl() && getSupabaseAnonKey());
}
