import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Linking,
} from 'react-native';

import { getStops } from '../services/api';
import { findNearbyStops } from '../utils/distance';

const RADIUS_OPTIONS = [
  { label: '500 m', value: 0.5 },
  { label: '1 km',  value: 1   },
  { label: '2 km',  value: 2   },
  { label: '5 km',  value: 5   },
];

// NearbyStops({ location })
// Automatically searches for nearby stops when location changes.
// Re-searches when the user changes the radius selector.
// Prevents stale results from overwriting newer ones.
export default function NearbyStops({ location }) {
  const [stops, setStops]       = useState([]);
  const [loading, setLoading]   = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError]       = useState('');
  const [radiusKm, setRadiusKm] = useState(2);

  // requestIdRef prevents an older fetch from overwriting a newer one
  const requestIdRef = useRef(0);

  async function loadNearbyStops(currentLocation, currentRadius) {
    if (!currentLocation) return;

    // Increment the request counter — if a newer call is made before this
    // one finishes, its ID will be higher, so this result gets discarded.
    const myRequestId = ++requestIdRef.current;

    setLoading(true);
    setError('');

    try {
      const data = await getStops();

      // Discard if a newer request has started
      if (myRequestId !== requestIdRef.current) return;

      const nearby = findNearbyStops(currentLocation, data, currentRadius);
      setStops(nearby);
      setSearched(true);
    } catch (err) {
      if (myRequestId !== requestIdRef.current) return;
      setError(err.message || 'Unable to load bus stops.');
    } finally {
      if (myRequestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }

  // Auto-search when location first arrives or changes
  useEffect(() => {
    if (location) {
      loadNearbyStops(location, radiusKm);
    }
  }, [location]);

  // Re-search when radius changes (only if we already have a location)
  useEffect(() => {
    if (location && searched) {
      loadNearbyStops(location, radiusKm);
    }
  }, [radiusKm]);

  if (!location) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Nearby Bus Stops</Text>

      {/* Radius selector */}
      <Text style={styles.label}>Search radius:</Text>
      <View style={styles.radRow}>
        {RADIUS_OPTIONS.map(opt => (
          <Pressable
            key={opt.value}
            style={[styles.radBtn, radiusKm === opt.value && styles.radBtnActive]}
            onPress={() => setRadiusKm(opt.value)}
          >
            <Text style={[styles.radText, radiusKm === opt.value && styles.radTextActive]}>
              {opt.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Manual refresh button */}
      <Pressable
        style={[styles.button, loading && styles.disabled]}
        disabled={loading}
        onPress={() => loadNearbyStops(location, radiusKm)}
      >
        <Text style={styles.buttonText}>
          {loading ? 'Searching...' : '↺ Refresh Nearby Stops'}
        </Text>
      </Pressable>

      {loading && <ActivityIndicator style={{ marginTop: 10 }} />}

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {/* Stop cards */}
      {stops.map((stop, index) => {
        const distText = stop.distance < 1
          ? Math.round(stop.distance * 1000) + ' m'
          : stop.distance.toFixed(2) + ' km';

        const mapsUrl =
          'https://www.google.com/maps/dir/?api=1' +
          '&destination=' + Number(stop.latitude) +
          ',' + Number(stop.longitude) +
          '&travelmode=walking';

        return (
          <View key={String(stop.id ?? index)} style={styles.card}>
            <Text style={styles.name}>
              {index + 1}. {stop.name || 'Bus Stop'}
            </Text>

            <Text style={styles.distance}>📍 {distText} away (straight-line)</Text>

            {Array.isArray(stop.servingRoutes) && stop.servingRoutes.length > 0 && (
              <Text style={styles.routes}>
                Routes: {stop.servingRoutes.map(r => r.routeName).join(', ')}
              </Text>
            )}

            <Pressable
              style={[styles.button, { marginTop: 10 }]}
              onPress={() =>
                Linking.openURL(mapsUrl).catch(() =>
                  setError('Unable to open Google Maps.')
                )
              }
            >
              <Text style={styles.buttonText}>Get Walking Directions</Text>
            </Pressable>
          </View>
        );
      })}

      {searched && !loading && stops.length === 0 && (
        <Text style={styles.note}>
          No known bus stops within{' '}
          {radiusKm < 1 ? radiusKm * 1000 + ' m' : radiusKm + ' km'} of your location.
        </Text>
      )}

      <Text style={styles.note}>Distances are straight-line, not road distance.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: 16 },
  title:   { fontSize: 18, fontWeight: 'bold', color: '#1a73e8', marginBottom: 10 },
  label:   { fontSize: 13, color: '#555', marginBottom: 6 },
  radRow:  { flexDirection: 'row', gap: 8, marginBottom: 12, flexWrap: 'wrap' },
  radBtn:  { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, borderWidth: 1, borderColor: '#1a73e8' },
  radBtnActive: { backgroundColor: '#1a73e8' },
  radText:      { fontSize: 13, color: '#1a73e8' },
  radTextActive:{ color: '#fff', fontWeight: '600' },
  button:  { backgroundColor: '#2563eb', padding: 12, borderRadius: 8 },
  disabled:{ opacity: 0.5 },
  buttonText: { color: '#ffffff', textAlign: 'center', fontWeight: 'bold' },
  card: {
    backgroundColor: '#ffffff', padding: 14, borderRadius: 8,
    marginTop: 10, borderWidth: 1, borderColor: '#dde3ec',
  },
  name:     { fontSize: 15, fontWeight: 'bold' },
  distance: { color: '#15803d', marginTop: 6 },
  routes:   { fontSize: 12, color: '#555', marginTop: 4 },
  error:    { color: '#dc2626', marginTop: 10 },
  note:     { fontSize: 12, color: '#666666', marginTop: 10 },
});
