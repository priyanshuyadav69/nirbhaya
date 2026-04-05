-- OPTION A (preferred): scheduled cleanup in Supabase
-- Requires extension pg_cron (Supabase: Database → Extensions → enable pg_cron on supported plans).
-- Adjust interval: 3 days (or 7 days by changing the interval).

-- select cron.schedule(
--   'delete-expired-nirbhaya-reports',
--   '15 * * * *',  -- every hour at :15 — tune as needed
--   $$ delete from public.reports where created_at < now() - interval '3 days'; $$
-- );

-- Manual one-off (SQL editor):
-- delete from public.reports where created_at < now() - interval '3 days';

-- For a 7-day retention instead, use: interval '7 days'
