-- LUXAI Database Schema
-- Run this in Supabase SQL Editor

-- Guests table
create table if not exists guests (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  nationality text not null,
  room text not null,
  rate int not null,
  nights int not null,
  purpose text not null,
  channel text not null,
  total_spend int default 0,
  room_revenue int default 0,
  ancillary int default 0,
  gvs int default 0,
  loyalty text default 'none',
  status text default 'in-house',
  offers_made int default 0,
  offers_accepted int default 0,
  created_at timestamptz default now()
);

-- Guest services table
create table if not exists guest_services (
  id uuid default gen_random_uuid() primary key,
  guest_id uuid references guests(id) on delete cascade,
  service_name text not null,
  department text not null,
  price int not null,
  created_at timestamptz default now()
);

-- Offers table
create table if not exists offers (
  id uuid default gen_random_uuid() primary key,
  guest_id uuid references guests(id) on delete cascade,
  title text not null,
  description text,
  price int not null,
  original_price int,
  discount_pct int default 0,
  confidence int default 0,
  trigger_type text not null,
  accepted boolean default false,
  reasoning jsonb,
  created_at timestamptz default now()
);

-- Past visits table
create table if not exists past_visits (
  id uuid default gen_random_uuid() primary key,
  guest_name text not null,
  nationality text not null,
  purpose text,
  loyalty text,
  gvs int,
  visit_data jsonb not null,
  created_at timestamptz default now()
);

-- Enable RLS. Open anon policies below are for local/demo use only.
-- Before production, run docs/migrations/002-product-hardening.sql
alter table guests enable row level security;
alter table guest_services enable row level security;
alter table offers enable row level security;
alter table past_visits enable row level security;

create policy "Allow all on guests" on guests for all using (true) with check (true);
create policy "Allow all on guest_services" on guest_services for all using (true) with check (true);
create policy "Allow all on offers" on offers for all using (true) with check (true);
create policy "Allow all on past_visits" on past_visits for all using (true) with check (true);
