// simulationDeterministic.js
// Calculates bus positions deterministically from a fixed start time
// and elapsed seconds — no setInterval, no file writes.
//
// Used by the production API (Vercel) so each request computes the
// current position on-the-fly.  Local development still uses the
// setInterval-based simulation.js via the existing /api/simulate endpoints.

'use strict';

const STEP_KM   = 0.01;  // how far the bus moves per step (≈ 1.1 km)
const STEP_SEC  = 10;    // how many seconds between steps

// SIM_EPOCH is the reference time the simulation "started".
// All position calculations are relative to this timestamp.
// Change this to reset all bus positions to their starting points.
const SIM_EPOCH = new Date('2026-11-23T08:00:00Z').getTime();

function toRad(deg) { return deg * Math.PI / 180; }

function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.asin(Math.sqrt(Math.min(1, Math.max(0, a))));
}

function round5(n) { return Math.round(n * 100000) / 100000; }

// computePosition(startLat, startLon, routeStops, stepIndex)
// Returns the position after `stepIndex` movement steps along the route.
function computePosition(startLat, startLon, routeStops, stepIndex) {
  if (!routeStops || routeStops.length < 2) {
    return { latitude: startLat, longitude: startLon, speed: 0, arrived: true };
  }

  // Build waypoints: start position + all route stop positions
  const waypoints = [
    { latitude: startLat, longitude: startLon },
    ...routeStops.map(s => ({ latitude: Number(s.latitude), longitude: Number(s.longitude) })),
  ];

  let lat = waypoints[0].latitude;
  let lon = waypoints[0].longitude;
  let waypointIdx = 1;
  let stepsLeft = stepIndex;

  while (stepsLeft > 0 && waypointIdx < waypoints.length) {
    const target = waypoints[waypointIdx];
    const latDiff = target.latitude  - lat;
    const lonDiff = target.longitude - lon;
    const dist    = Math.sqrt(latDiff ** 2 + lonDiff ** 2); // degrees (approx)

    const stepDeg = STEP_KM / 111; // 0.01km / 111 km per degree ≈ 0.00009 deg

    if (dist <= stepDeg) {
      lat = target.latitude;
      lon = target.longitude;
      waypointIdx++;
      stepsLeft--;
    } else {
      lat = round5(lat + (latDiff / dist) * stepDeg);
      lon = round5(lon + (lonDiff / dist) * stepDeg);
      stepsLeft = 0;
    }
  }

  const arrived = waypointIdx >= waypoints.length;
  return {
    latitude:  round5(lat),
    longitude: round5(lon),
    speed:     arrived ? 0 : 32, // fixed demo speed
    arrived,
  };
}

// computeAllLocations(buses, stops, routes, seedLocations)
// Returns the current computed location for each bus, based on
// elapsed time since SIM_EPOCH.
function computeAllLocations(buses, stops, routes, seedLocations) {
  const now        = Date.now();
  const elapsedSec = Math.max(0, (now - SIM_EPOCH) / 1000);
  const stepIndex  = Math.floor(elapsedSec / STEP_SEC);

  return buses.map(function (bus) {
    // Find this bus's seed (starting) location
    const seed = seedLocations.find(l => l.busId === bus.id);
    if (!seed) return null;

    // Find the route for this bus
    const route = routes.find(r => r.id === bus.routeId);
    if (!route) {
      return {
        busId: bus.id, latitude: seed.latitude, longitude: seed.longitude,
        speed: 0, lastUpdated: new Date().toISOString(),
        note: 'SIMULATED DEMO DATA — not real GPS',
      };
    }

    // Build ordered stop objects for this route
    const routeStops = route.stopIds.map(id => stops.find(s => s.id === id)).filter(Boolean);

    const pos = computePosition(seed.latitude, seed.longitude, routeStops, stepIndex);

    return {
      busId:       bus.id,
      latitude:    pos.latitude,
      longitude:   pos.longitude,
      speed:       pos.speed,
      lastUpdated: new Date().toISOString(),
      note:        'SIMULATED DEMO DATA — not real GPS',
    };
  }).filter(Boolean);
}

module.exports = { computeAllLocations };
