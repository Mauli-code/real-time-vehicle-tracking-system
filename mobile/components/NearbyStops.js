import React, { useState } from 'react';

import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

import { getStops } from '../services/api';
import { findNearbyStops } from '../utils/distance';

export default function NearbyStops({ location }) {
  const [stops, setStops] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState('');

  async function loadNearbyStops() {
    setLoading(true);
    setError('');
    setStops([]);
    setSearched(false);

    try {
      const data = await getStops();
      const nearby = findNearbyStops(location, data);

      setStops(nearby);
      setSearched(true);
    } catch (error) {
      setError(error.message || 'Unable to load bus stops.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Nearest Bus Stops</Text>

      <Pressable
        style={styles.button}
        disabled={loading}
        onPress={loadNearbyStops}
      >
        <Text style={styles.buttonText}>
          {loading ? 'Finding stops...' : 'Find Nearby Stops'}
        </Text>
      </Pressable>

      {loading && (
        <ActivityIndicator style={{ marginTop: 10 }} />
      )}

      {error ? (
        <Text style={styles.error}>{error}</Text>
      ) : null}

      {stops.map((stop, index) => (
        <View
          key={String(stop.id ?? index)}
          style={styles.card}
        >
          <Text style={styles.name}>
            {index + 1}. {stop.name || stop.stopName || 'Bus Stop'}
          </Text>

          <Text style={styles.distance}>
            {stop.distance.toFixed(2)} km away
          </Text>
        </View>
      ))}

      {searched && stops.length === 0 && (
        <Text style={styles.note}>
          No bus stops with valid coordinates found.
        </Text>
      )}

      <Text style={styles.note}>
        Straight-line distance, not road distance.
      </Text>

      <Text style={styles.note}>
        Distances are calculated on your device.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a73e8',
    marginBottom: 10,
  },
  button: {
    backgroundColor: '#2563eb',
    padding: 12,
    borderRadius: 8,
  },
  buttonText: {
    color: '#ffffff',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  card: {
    backgroundColor: '#ffffff',
    padding: 14,
    borderRadius: 8,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#dde3ec',
  },
  name: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  distance: {
    color: '#15803d',
    marginTop: 6,
  },
  error: {
    color: '#dc2626',
    marginTop: 10,
  },
  note: {
    fontSize: 12,
    color: '#666666',
    marginTop: 10,
  },
});
