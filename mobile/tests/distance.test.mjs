import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const source = fs.readFileSync(
  new URL('../utils/distance.js', import.meta.url),
  'utf8'
);

const {
  calculateDistance,
  findNearbyStops
} = await import(
  'data:text/javascript;base64,' +
  Buffer.from(source).toString('base64')
);

test('Same location has zero distance', () => {
  assert.equal(
    calculateDistance(31.1, 77.1, 31.1, 77.1),
    0
  );
});

test('Distance between different locations is positive', () => {
  const distance = calculateDistance(
    31.1, 77.1, 32.1, 77.1
  );

  assert.ok(distance > 0);
});

test('One degree latitude is approximately 111 km', () => {
  const distance = calculateDistance(0, 0, 1, 0);

  assert.ok(Math.abs(distance - 111.2) < 1);
});

test('Empty stop list returns empty results', () => {
  const result = findNearbyStops(
    { latitude: 31.1, longitude: 77.1 },
    []
  );

  assert.deepEqual(result, []);
});

test('Nearby stops are sorted by distance', () => {
  const location = {
    latitude: 31.1,
    longitude: 77.1
  };

  const stops = [
    {
      id: 1,
      latitude: 32.1,
      longitude: 77.1
    },
    {
      id: 2,
      latitude: 31.2,
      longitude: 77.1
    }
  ];

  const result = findNearbyStops(location, stops);

  assert.equal(result[0].id, 2);
  assert.equal(result[1].id, 1);
});

test('Maximum five nearby stops are returned', () => {
  const stops = Array.from({ length: 10 }, (_, i) => ({
    id: i,
    latitude: 31.1 + i * 0.01,
    longitude: 77.1
  }));

  const result = findNearbyStops(
    { latitude: 31.1, longitude: 77.1 },
    stops
  );

  assert.equal(result.length, 5);
});
