import React, { useState } from 'react';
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

export default function NearbyStops({ location }) {
  const [stops, setStops]       = useState([]);
  const [loading, setLoading]   = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError]       = useState('');
  const [radiusKm, setRadiusKm] = useState(2);

  async function loadNearbyStops() {
    setLoading(true);
    setError('');
    setStops([]);
    setSearched(false);

    try {
      const data   = await getStops();
      const nearby = findNearbyStops(location, data, radiusKm);
      setStops(nearby);
      setSearched(true);
    } catch (err) {
      setError(err.message || 'Unable to load bus stops.');
    } finally {
      setLoading(false);
    }
  }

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

      <Pressable
        style={styles.button}
        disabled={loading}
        onPress={loadNearbyStops}
      >
        <Text style={styles.buttonText}>
          {loading ? 'Finding stops...' : 'Find Nearby Stops'}
        </Text>
      </Pressable>

      {loading && <ActivityIndicator style={{ marginTop: 10 }} />}

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {stops.map((stop, index) => (
        <View key={String(stop.id ?? index)} style={styles.card}>
          <Text style={styles.name}>
            {index + 1}. {stop.name || stop.stopName || 'Bus Stop'}
          </Text>

          <Text style={styles.distance}>
            {stop.distance < 1
              ? Math.round(stop.distance * 1000) + ' m'
              : stop.distance.toFixed(2) + ' km'} away
          </Text>

          {/* Show routes serving this stop */}
          {Array.isArray(stop.servingRoutes) && stop.servingRoutes.length > 0 && (
            <Text style={styles.routes}>
              Routes: {stop.servingRoutes.map(r => r.routeName).join(', ')}
            </Text>
          )}

          <Pressable
            style={[styles.button, { marginTop: 10 }]}
            onPress={() => {
              const url =
                'https://www.google.com/maps/dir/?api=1' +
                '&destination=' + stop.latitude +
                ',' + stop.longitude +
                '&travelmode=walking';
              Linking.openURL(url).catch(() => {
                setError('Unable to open Google Maps.');
              });
            }}
          >
            <Text style={styles.buttonText}>Get Walking Directions</Text>
          </Pressable>
        </View>
      ))}

      {searched && stops.length === 0 && (
        <Text style={styles.note}>
          No known bus stops within {radiusKm < 1 ? (radiusKm * 1000) + ' m' : radiusKm + ' km'} of your location.
        </Text>
      )}

      <Text style={styles.note}>Straight-line distance, not road distance.</Text>
      <Text style={styles.note}>Distances are calculated on your device.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: 16 },
  title: { fontSize: 18, fontWeight: 'bold', color: '#1a73e8', marginBottom: 10 },
  label: { fontSize: 13, color: '#555', marginBottom: 6 },
  radRow: { flexDirection: 'row', gap: 8, marginBottom: 12, flexWrap: 'wrap' },
  radBtn: {
    paddingHorizontal: 14, paddingVertical: 7,
    borderRadius: 20, borderWidth: 1, borderColor: '#1a73e8',
  },
  radBtnActive: { backgroundColor: '#1a73e8' },
  radText: { fontSize: 13, color: '#1a73e8' },
  radTextActive: { color: '#fff', fontWeight: '600' },
  button: { backgroundColor: '#2563eb', padding: 12, borderRadius: 8 },
  buttonText: { color: '#ffffff', textAlign: 'center', fontWeight: 'bold' },
  card: {
    backgroundColor: '#ffffff', padding: 14, borderRadius: 8,
    marginTop: 10, borderWidth: 1, borderColor: '#dde3ec',
  },
  name: { fontSize: 15, fontWeight: 'bold' },
  distance: { color: '#15803d', marginTop: 6 },
  routes: { fontSize: 12, color: '#555', marginTop: 4 },
  error: { color: '#dc2626', marginTop: 10 },
  note: { fontSize: 12, color: '#666666', marginTop: 10 },
});
