import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';
import { getBusLocation } from '../services/api';

export default function LiveLocation({ busId }) {
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useFocusEffect(
    React.useCallback(() => {
      let active = true;
      let busy = false;

      async function loadLocation() {
        if (busy) return;
        busy = true;

        try {
          const data = await getBusLocation(busId);

          if (active) {
            setLocation(data);
            setError('');
          }
        } catch (error) {
          if (active) {
            setError(error.message || 'Unable to refresh location.');
          }
        } finally {
          busy = false;

          if (active) {
            setLoading(false);
          }
        }
      }

      loadLocation();

      const timer = setInterval(loadLocation, 10000);

      return () => {
        active = false;
        clearInterval(timer);
      };
    }, [busId])
  );

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Live Bus Location</Text>

      {loading && <ActivityIndicator size="small" />}

      {error ? (
        <Text style={styles.error}>{error}</Text>
      ) : null}

      {location && (
        <View>
          <Text style={styles.text}>
            Latitude: {location.latitude ?? 'Unavailable'}
          </Text>

          <Text style={styles.text}>
            Longitude: {location.longitude ?? 'Unavailable'}
          </Text>

          <Text style={styles.text}>
            Speed: {location.speed ?? 'Unavailable'} km/h
          </Text>

          <Text style={styles.updated}>
            Last updated: {
              location.lastUpdated
                ? new Date(location.lastUpdated).toLocaleTimeString()
                : 'Unavailable'
            }
          </Text>
        </View>
      )}

      <Text style={styles.info}>
        Automatic refresh every 10 seconds
      </Text>

      <Text style={styles.info}>
        Simulated GPS data
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 10,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#dde3ec',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a73e8',
    marginBottom: 12,
  },
  text: {
    fontSize: 15,
    marginBottom: 8,
    color: '#333333',
  },
  updated: {
    fontSize: 12,
    color: '#666666',
    marginTop: 8,
  },
  info: {
    fontSize: 12,
    color: '#15803d',
    marginTop: 8,
  },
  error: {
    color: '#dc2626',
    marginBottom: 10,
  },
});
