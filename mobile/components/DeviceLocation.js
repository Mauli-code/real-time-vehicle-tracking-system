import React, { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Linking,
} from 'react-native';

import * as Location from 'expo-location';
import NearbyStops from './NearbyStops';

export default function DeviceLocation() {
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showSettings, setShowSettings] = useState(false);

  async function findLocation() {
    setLoading(true);
    setError('');
    setLocation(null);
    setShowSettings(false);

    try {
      const permission =
        await Location.requestForegroundPermissionsAsync();

      if (permission.status !== 'granted') {
        setError('Location permission denied.');
        setShowSettings(!permission.canAskAgain);
        return;
      }

      const enabled =
        await Location.hasServicesEnabledAsync();

      if (!enabled) {
        setError('Please enable device location services.');
        return;
      }

      const result =
        await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });

      setLocation(result.coords);

      if (result.coords.accuracy == null ||
          result.coords.accuracy > 100) {
        setError('GPS accuracy is low. Move outdoors and enable precise location.');
      }

    } catch {
      setError('Unable to get location. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Your Location</Text>

      <Text style={styles.description}>
        Allow location access to find nearby bus stops.
      </Text>

      <Pressable
        style={[styles.button, loading && styles.disabled]}
        disabled={loading}
        onPress={findLocation}
        accessibilityRole="button"
      >
        <Text style={styles.buttonText}>
          {loading ? 'Finding location...' : 'Get / Refresh My Location'}
        </Text>
      </Pressable>

      {loading && (
        <ActivityIndicator style={styles.loader} />
      )}

      {error ? (
        <Text style={styles.error}>{error}</Text>
      ) : null}

      {showSettings && (
        <Pressable
          style={styles.button}
          onPress={() => Linking.openSettings().catch(() => {
            setError('Please open device settings manually.');
          })}
        >
          <Text style={styles.buttonText}>Open Settings</Text>
        </Pressable>
      )}

      {location && (
        <View style={styles.result}>
          <Text style={styles.success}>
            Location received successfully
          </Text>

          <Text style={styles.text}>
            Latitude: {location.latitude.toFixed(5)}
          </Text>

          <Text style={styles.text}>
            Longitude: {location.longitude.toFixed(5)}
          </Text>

          <Text style={styles.text}>
            Accuracy: {
              location.accuracy != null
                ? Math.round(location.accuracy) + ' metres'
                : 'Unavailable'
            }
          </Text>

          <NearbyStops location={location} />

          <Pressable onPress={() => setLocation(null)}>
            <Text style={styles.clear}>Clear Location</Text>
          </Pressable>
        </View>
      )}

      <Text style={styles.note}>
        Your location is not saved or sent to the server.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 10,
    marginTop: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#dde3ec',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a73e8',
    marginBottom: 10,
  },
  description: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 12,
  },
  button: {
    backgroundColor: '#2563eb',
    padding: 14,
    borderRadius: 8,
    marginTop: 8,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  disabled: {
    opacity: 0.5,
  },
  loader: {
    marginTop: 12,
  },
  result: {
    backgroundColor: '#f0f4f8',
    padding: 12,
    borderRadius: 8,
    marginTop: 15,
  },
  success: {
    color: '#15803d',
    fontWeight: 'bold',
    marginBottom: 10,
  },
  text: {
    fontSize: 14,
    marginBottom: 6,
  },
  error: {
    color: '#dc2626',
    marginTop: 10,
  },
  clear: {
    color: '#2563eb',
    marginTop: 10,
    fontWeight: 'bold',
  },
  note: {
    fontSize: 12,
    color: '#666666',
    marginTop: 12,
  },
});
