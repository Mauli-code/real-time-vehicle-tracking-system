// db.js
// Database abstraction layer.
// In production:  reads from Supabase (PostgreSQL) using the pg client.
// In development: falls back to local JSON files when DATABASE_URL is not set.
//
// Set DATABASE_URL in your .env or Vercel environment variables:
//   DATABASE_URL=postgresql://postgres.[ref]:[password]@aws-0-ap-south-1.pooler.supabase.com:6543/postgres

'use strict';

const path = require('path');
const fs   = require('fs');

// ── Helpers ───────────────────────────────────────────────────
function loadJSON(filename) {
  return JSON.parse(
    fs.readFileSync(path.join(__dirname, 'data', filename), 'utf-8')
  );
}

// ── Database client (lazy-initialised) ───────────────────────
let pool = null;

function getPool() {
  if (pool) return pool;
  if (!process.env.DATABASE_URL) return null;

  const { Pool } = require('pg');
  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }, // required for Supabase
    max: 5,
  });
  return pool;
}

// ── Generic query helper ──────────────────────────────────────
async function query(sql, params) {
  const p = getPool();
  if (!p) throw new Error('No database connection');
  const result = await p.query(sql, params);
  return result.rows;
}

// ── Camel-case converter ──────────────────────────────────────
// Supabase returns snake_case columns; convert to camelCase to
// preserve existing API response shapes.
function toCamel(row) {
  const out = {};
  for (const [k, v] of Object.entries(row)) {
    const camel = k.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
    out[camel] = v;
  }
  return out;
}

// ── Data accessors ────────────────────────────────────────────
// Each function tries the database first; falls back to JSON.

async function getBuses() {
  if (!process.env.DATABASE_URL) return loadJSON('buses.json');
  const rows = await query('SELECT * FROM buses ORDER BY id');
  return rows.map(r => ({
    id: r.id, busNumber: r.bus_number, source: r.source,
    destination: r.destination, routeName: r.route_name,
    routeId: r.route_id, fuelType: r.fuel_type,
    emissionStandard: r.emission_standard, available: r.available, note: r.note,
  }));
}

async function getStops() {
  if (!process.env.DATABASE_URL) return loadJSON('stops.json');
  const rows = await query('SELECT * FROM stops ORDER BY id');
  return rows.map(r => ({
    id: r.id, name: r.name, city: r.city,
    latitude: parseFloat(r.latitude), longitude: parseFloat(r.longitude), note: r.note,
  }));
}

async function getRoutes() {
  if (!process.env.DATABASE_URL) return loadJSON('routes.json');
  const rows = await query('SELECT * FROM routes ORDER BY id');
  return rows.map(r => ({
    id: r.id, routeName: r.route_name, source: r.source,
    destination: r.destination, stopIds: r.stop_ids, note: r.note,
  }));
}

async function getLocations() {
  if (!process.env.DATABASE_URL) return loadJSON('locations.json');
  const rows = await query('SELECT * FROM locations ORDER BY bus_id');
  return rows.map(r => ({
    busId: r.bus_id, latitude: parseFloat(r.latitude),
    longitude: parseFloat(r.longitude), speed: parseFloat(r.speed),
    lastUpdated: r.last_updated, note: r.note,
  }));
}

async function getSchedules() {
  if (!process.env.DATABASE_URL) return loadJSON('schedules.json');
  const rows = await query('SELECT * FROM schedules ORDER BY id');
  return rows.map(r => ({
    id: r.id, busId: r.bus_id, routeId: r.route_id,
    departureTime: r.departure_time, arrivalTime: r.arrival_time,
    operatingDays: r.operating_days, stopTimings: r.stop_timings, note: r.note,
  }));
}

async function getTraffic() {
  if (!process.env.DATABASE_URL) return loadJSON('traffic.json');
  const rows = await query('SELECT * FROM traffic ORDER BY route_id');
  return rows.map(r => ({
    routeId: r.route_id, trafficLevel: r.traffic_level,
    delayMinutes: r.delay_minutes, description: r.description,
    lastUpdated: r.last_updated, note: r.note,
  }));
}

// Update a single bus location (used by deterministic simulation)
async function updateLocation(busId, latitude, longitude, speed) {
  if (!process.env.DATABASE_URL) return; // local: handled by simulation.js
  await query(
    `UPDATE locations
     SET latitude=$1, longitude=$2, speed=$3, last_updated=now()
     WHERE bus_id=$4`,
    [latitude, longitude, speed, busId]
  );
}

module.exports = {
  getBuses, getStops, getRoutes, getLocations,
  getSchedules, getTraffic, updateLocation,
  isUsingDatabase: () => !!process.env.DATABASE_URL,
};
