-- LUXAI product hardening migration
-- Run AFTER docs/schema.sql. Safe to re-run.
--
-- NOTE: The authenticated policies below only take effect once staff sign in
-- with Supabase Auth (email/password). Until auth is wired, keep the open
-- anon policies from schema.sql or the app will see empty tables.

create index if not exists idx_guest_services_guest_id on guest_services (guest_id);
create index if not exists idx_offers_guest_id on offers (guest_id);
create index if not exists idx_past_visits_guest_name on past_visits (guest_name);
create index if not exists idx_guests_status on guests (status);

-- Staff access policies (Supabase Auth required)
drop policy if exists "Staff read guests" on guests;
create policy "Staff read guests" on guests for select to authenticated using (true);

drop policy if exists "Staff write guests" on guests;
create policy "Staff write guests" on guests for insert to authenticated with check (true);

drop policy if exists "Staff update guests" on guests;
create policy "Staff update guests" on guests for update to authenticated using (true) with check (true);

drop policy if exists "Staff read services" on guest_services;
create policy "Staff read services" on guest_services for select to authenticated using (true);

drop policy if exists "Staff write services" on guest_services;
create policy "Staff write services" on guest_services for all to authenticated using (true) with check (true);

drop policy if exists "Staff read offers" on offers;
create policy "Staff read offers" on offers for select to authenticated using (true);

drop policy if exists "Staff write offers" on offers;
create policy "Staff write offers" on offers for all to authenticated using (true) with check (true);

drop policy if exists "Staff read past visits" on past_visits;
create policy "Staff read past visits" on past_visits for select to authenticated using (true);

drop policy if exists "Staff write past visits" on past_visits;
create policy "Staff write past visits" on past_visits for all to authenticated using (true) with check (true);
