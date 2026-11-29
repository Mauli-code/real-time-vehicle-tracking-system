function toRadians(degrees) {
  return degrees * Math.PI / 180;
}

// calculateDistance(lat1, lon1, lat2, lon2)
// Returns straight-line distance in kilometres using the Haversine formula.
// Arguments must be (latitude, longitude) in that order — not swapped.
export function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth radius in km

  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
    Math.cos(toRadians(lat2)) *
    Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.asin(Math.sqrt(Math.min(1, Math.max(0, a))));

  return R * c;
}

// findNearbyStops(location, stops, radiusKm, maxResults)
// Returns stops within radiusKm of location, sorted nearest-first.
// maxResults defaults to all matching stops (no arbitrary cap).
export function findNearbyStops(location, stops, radiusKm = Infinity, maxResults = Infinity) {
  if (
    location == null ||
    !Number.isFinite(Number(location.latitude)) ||
    !Number.isFinite(Number(location.longitude)) ||
    Math.abs(Number(location.latitude)) > 90 ||
    Math.abs(Number(location.longitude)) > 180
  ) {
    return [];
  }

  const results = stops
    .filter(stop =>
      stop.latitude  != null &&
      stop.longitude != null &&
      Number.isFinite(Number(stop.latitude)) &&
      Number.isFinite(Number(stop.longitude)) &&
      Math.abs(Number(stop.latitude))  <= 90 &&
      Math.abs(Number(stop.longitude)) <= 180
    )
    .map(stop => ({
      ...stop,
      distance: calculateDistance(
        Number(location.latitude),
        Number(location.longitude),
        Number(stop.latitude),
        Number(stop.longitude)
      ),
    }))
    .filter(stop => stop.distance <= radiusKm)
    .sort((a, b) => a.distance - b.distance);

  return maxResults === Infinity ? results : results.slice(0, maxResults);
}

