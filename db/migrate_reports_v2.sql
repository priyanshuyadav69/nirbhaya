-- Run once if you already have `reports` with `notes` column (no location_name / description).
-- Supabase → SQL Editor

alter table public.reports
  add column if not exists location_name text;

alter table public.reports
  add column if not exists description text;

update public.reports
set description = coalesce(description, notes)
where description is null and notes is not null;

-- Optional: drop legacy column after verifying data
-- alter table public.reports drop column if exists notes;

create index if not exists reports_lat_lng_idx
  on public.reports (latitude, longitude);

create index if not exists reports_created_at_idx
  on public.reports (created_at desc);
