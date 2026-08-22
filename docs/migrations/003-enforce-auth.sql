-- LUXAI auth enforcement
-- Run this ONLY after:
--   1. docs/schema.sql and 002-product-hardening.sql are applied
--   2. Staff accounts exist (Supabase Dashboard > Authentication > Users > Add user)
--   3. The app with the sign-in gate is deployed
-- Until then, keep the open anon policies from schema.sql or the app will see empty tables.

drop policy if exists "Allow all on guests" on guests;
drop policy if exists "Allow all on guest_services" on guest_services;
drop policy if exists "Allow all on offers" on offers;
drop policy if exists "Allow all on past_visits" on past_visits;

select 'Anon access removed. Authenticated staff policies from 002-product-hardening.sql are now the only path.' as status;
