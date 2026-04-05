-- NIRBHAYA — run in Supabase SQL editor (fresh project)
create extension if not exists "uuid-ossp";

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  latitude double precision not null,
  longitude double precision not null,
  location_name text,
  incident_type text not null,
  severity integer not null check (severity >= 1 and severity <= 5),
  time_slot text not null,
  description text,
  created_at timestamptz not null default now()
);

create index if not exists reports_lat_lng_idx
  on public.reports (latitude, longitude);

create index if not exists reports_created_at_idx
  on public.reports (created_at desc);

alter table public.reports enable row level security;

create policy "Allow anonymous read reports"
  on public.reports for select
  using (true);

create policy "Allow anonymous insert reports"
  on public.reports for insert
  with check (true);
