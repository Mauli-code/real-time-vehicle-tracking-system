-- =============================================================
-- Real-Time Vehicle Tracking System — Supabase Schema
-- Run this in the Supabase SQL Editor to create all tables.
-- =============================================================

-- ── buses ─────────────────────────────────────────────────────
create table if not exists buses (
  id               text primary key,
  bus_number       text not null,
  source           text not null,
  destination      text not null,
  route_name       text,
  route_id         text,
  fuel_type        text check (fuel_type in ('Diesel','CNG','Electric','Unknown')),
  emission_standard text check (emission_standard in ('BS-IV','BS-VI','Not Applicable','Unknown')),
  available        boolean not null default true,
  note             text
);

-- ── stops ─────────────────────────────────────────────────────
create table if not exists stops (
  id        text primary key,
  name      text not null,
  city      text not null default 'Pune',
  latitude  numeric(9,6) not null,
  longitude numeric(9,6) not null,
  note      text
);

-- ── routes ────────────────────────────────────────────────────
create table if not exists routes (
  id         text primary key,
  route_name text not null,
  source     text not null,
  destination text not null,
  stop_ids   text[] not null,  -- ordered array of stop IDs
  note       text
);

-- ── locations ─────────────────────────────────────────────────
-- Simulated GPS positions. Updated by the simulation logic.
create table if not exists locations (
  bus_id       text primary key references buses(id),
  latitude     numeric(9,6) not null,
  longitude    numeric(9,6) not null,
  speed        numeric(5,1) not null default 0,
  last_updated timestamptz not null default now(),
  note         text
);

-- ── schedules ─────────────────────────────────────────────────
create table if not exists schedules (
  id              text primary key,
  bus_id          text not null references buses(id),
  route_id        text not null references routes(id),
  departure_time  text not null,  -- HH:MM (IST)
  arrival_time    text not null,  -- HH:MM (IST)
  operating_days  text[] not null,
  stop_timings    jsonb not null, -- [{stopId,arrivalTime,departureTime}]
  note            text
);

-- ── traffic ───────────────────────────────────────────────────
create table if not exists traffic (
  route_id      text primary key references routes(id),
  traffic_level text not null check (traffic_level in ('light','moderate','heavy','unavailable')),
  delay_minutes integer not null default 0 check (delay_minutes >= 0),
  description   text,
  last_updated  timestamptz not null default now(),
  note          text
);

-- =============================================================
-- Row Level Security — allow public read, deny all writes
-- (The backend writes via the service role key only)
-- =============================================================
alter table buses     enable row level security;
alter table stops     enable row level security;
alter table routes    enable row level security;
alter table locations enable row level security;
alter table schedules enable row level security;
alter table traffic   enable row level security;

-- Public read policies (anon key can SELECT)
create policy "public read buses"     on buses     for select using (true);
create policy "public read stops"     on stops     for select using (true);
create policy "public read routes"    on routes    for select using (true);
create policy "public read locations" on locations for select using (true);
create policy "public read schedules" on schedules for select using (true);
create policy "public read traffic"   on traffic   for select using (true);
-- No INSERT/UPDATE/DELETE policies = only the service role (backend) can write
