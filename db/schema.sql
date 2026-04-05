-- NIRBHAYA MVP — run in Supabase SQL editor
create extension if not exists "uuid-ossp";

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  latitude double precision not null,
  longitude double precision not null,
  incident_type text not null,
  severity integer not null check (severity >= 1 and severity <= 5),
  time_slot text not null,
  notes text,
  created_at timestamptz not null default now()
);

alter table public.reports enable row level security;

-- Anonymous insert/select for MVP demo (tighten for production)
create policy "Allow anonymous read reports"
  on public.reports for select
  using (true);

create policy "Allow anonymous insert reports"
  on public.reports for insert
  with check (true);
