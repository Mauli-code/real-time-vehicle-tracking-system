function toRadians(degrees) {
  return degrees * Math.PI / 180;
}

export function calculateDistance(lat1, lon1, lat2, lon2) {
  const radius = 6371;

  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
    Math.cos(toRadians(lat2)) *
    Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.asin(
    Math.sqrt(Math.min(1, Math.max(0, a)))
  );

  return radius * c;
}

export function findNearbyStops(location, stops, radiusKm = Infinity) {
  return stops
    .filter(stop =>
      stop.latitude != null &&
      stop.longitude != null &&
      Number.isFinite(Number(stop.latitude)) &&
      Number.isFinite(Number(stop.longitude)) &&
      Math.abs(Number(stop.latitude)) <= 90 &&
      Math.abs(Number(stop.longitude)) <= 180
    )
    .map(stop => ({
      ...stop,
      distance: calculateDistance(
        location.latitude,
        location.longitude,
        Number(stop.latitude),
        Number(stop.longitude)
      ),
    }))
    .filter(stop => stop.distance <= radiusKm)
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 5);
}
