import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const source = fs.readFileSync(
  new URL('../utils/distance.js', import.meta.url),
  'utf8'
);
const { calculateDistance, findNearbyStops } = await import(
  'data:text/javascript;base64,' + Buffer.from(source).toString('base64')
);

// ── calculateDistance ───────────────────────────────────────

test('Same location returns exactly 0 km', () => {
  assert.equal(calculateDistance(18.5018, 73.8636, 18.5018, 73.8636), 0);
});

test('1 degree latitude ≈ 111.2 km', () => {
  const d = calculateDistance(0, 0, 1, 0);
  assert.ok(Math.abs(d - 111.2) < 0.5, `Got ${d.toFixed(2)}, expected ~111.2`);
});

test('Swargate to Shivajinagar ≈ 3.6 km', () => {
  // Swargate: 18.5018,73.8636  Shivajinagar: 18.5308,73.8475
  const d = calculateDistance(18.5018, 73.8636, 18.5308, 73.8475);
  assert.ok(d > 3.4 && d < 3.9, `Got ${d.toFixed(3)} km, expected 3.4–3.9`);
});

test('Swargate to Pune Station ≈ 3.2 km', () => {
  // Pune Station: 18.5289,73.8744
  const d = calculateDistance(18.5018, 73.8636, 18.5289, 73.8744);
  assert.ok(d > 2.9 && d < 3.5, `Got ${d.toFixed(3)} km, expected 2.9–3.5`);
});

test('Lat/lon NOT swapped — different result when arguments swapped', () => {
  const correct = calculateDistance(18.5018, 73.8636, 18.5289, 73.8744);
  const swapped = calculateDistance(73.8636, 18.5018, 73.8744, 18.5289);
  assert.ok(
    Math.abs(correct - swapped) > 0.1,
    'Swapped and correct order should differ — if same, coordinates may be swapped'
  );
});

test('Distance is always non-negative', () => {
  assert.ok(calculateDistance(18.5, 73.8, 17.9, 72.5) >= 0);
  assert.ok(calculateDistance(0, 0, -1, -1) >= 0);
});

// ── findNearbyStops ─────────────────────────────────────────

const PUNE_STOPS = [
  { id: 'STOP001', name: 'Swargate',      latitude: 18.5018, longitude: 73.8636 },
  { id: 'STOP005', name: 'Shivajinagar',  latitude: 18.5308, longitude: 73.8475 },
  { id: 'STOP006', name: 'Pune Station',  latitude: 18.5289, longitude: 73.8744 },
  { id: 'STOP007', name: 'Hadapsar',      latitude: 18.5089, longitude: 73.9260 },
  { id: 'STOP009', name: 'Baner',         latitude: 18.5590, longitude: 73.7868 },
];

const SWARGATE = { latitude: 18.5018, longitude: 73.8636 };

test('Empty stop list returns empty results', () => {
  assert.deepEqual(findNearbyStops(SWARGATE, []), []);
});

test('Invalid location (null) returns empty results', () => {
  assert.deepEqual(findNearbyStops(null, PUNE_STOPS), []);
});

test('Invalid location (NaN) returns empty results', () => {
  assert.deepEqual(findNearbyStops({ latitude: NaN, longitude: 73.8 }, PUNE_STOPS), []);
});

test('Stops with invalid coordinates are excluded', () => {
  const mixed = [
    ...PUNE_STOPS,
    { id: 'BAD1', name: 'NoCoords' },
    { id: 'BAD2', name: 'NullCoords', latitude: null, longitude: null },
    { id: 'BAD3', name: 'OutOfRange', latitude: 999, longitude: 73.8 },
  ];
  const result = findNearbyStops(SWARGATE, mixed, 10);
  const ids = result.map(s => s.id);
  assert.ok(!ids.includes('BAD1') && !ids.includes('BAD2') && !ids.includes('BAD3'));
});

test('Results are sorted nearest-first', () => {
  const result = findNearbyStops(SWARGATE, PUNE_STOPS, 10);
  for (let i = 1; i < result.length; i++) {
    assert.ok(
      result[i].distance >= result[i - 1].distance,
      `Stop at index ${i} (${result[i].distance.toFixed(2)}) is closer than ${i-1} (${result[i-1].distance.toFixed(2)})`
    );
  }
});

test('From Swargate: nearest stop is Swargate itself (0 km)', () => {
  const result = findNearbyStops(SWARGATE, PUNE_STOPS, 10);
  assert.equal(result[0].id, 'STOP001');
  assert.equal(result[0].distance, 0);
});

test('Radius 2 km from Swargate excludes Shivajinagar (3.6 km away)', () => {
  const result = findNearbyStops(SWARGATE, PUNE_STOPS, 2);
  assert.ok(!result.some(s => s.id === 'STOP005'), 'Shivajinagar should be outside 2 km');
});

test('Radius 5 km from Swargate includes Shivajinagar (3.6 km)', () => {
  const result = findNearbyStops(SWARGATE, PUNE_STOPS, 5);
  assert.ok(result.some(s => s.id === 'STOP005'), 'Shivajinagar should be within 5 km');
});

test('Radius 0.5 km from Swargate only returns exact match', () => {
  const result = findNearbyStops(SWARGATE, PUNE_STOPS, 0.5);
  // Only Swargate itself is within 500 m
  assert.equal(result.length, 1);
  assert.equal(result[0].id, 'STOP001');
});

test('No cap — all stops within radius are returned', () => {
  // Create 10 stops all within 1 km of SWARGATE (tiny offsets)
  const many = Array.from({ length: 10 }, (_, i) => ({
    id: 'T' + i, name: 'Test' + i,
    latitude:  18.5018 + i * 0.001,
    longitude: 73.8636,
  }));
  const result = findNearbyStops(SWARGATE, many, 10);
  // Previously capped at 5 — now should return all 10
  assert.equal(result.length, 10, 'Should return all 10 stops, not be capped at 5');
});

test('Distance displayed in metres for sub-1-km results', () => {
  const result = findNearbyStops(SWARGATE, PUNE_STOPS, 0.5);
  if (result.length > 0) {
    // The distance should be < 1, so it would display as metres
    assert.ok(result[0].distance < 1, 'Should be sub-1-km for metre display');
  }
});
