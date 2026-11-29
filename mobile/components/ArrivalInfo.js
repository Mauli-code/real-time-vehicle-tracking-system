import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Pressable,
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';
import { getBusETA, getBusTraffic } from '../services/api';

export default function ArrivalInfo({ busId }) {
  const [eta, setEta] = useState(null);
  const [traffic, setTraffic] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);

  useFocusEffect(
    React.useCallback(() => {
      let active = true;
      let busy = false;

      async function loadInformation() {
        if (busy) return;
        busy = true;

        try {
          const results = await Promise.all([
            getBusETA(busId),
            getBusTraffic(busId),
          ]);

          if (active) {
            setEta(results[0]);
            setTraffic(results[1]);
            setError('');
          }
        } catch (error) {
          if (active) {
            setError(error.message || 'Unable to refresh arrival information.');
          }
        } finally {
          busy = false;

          if (active) setLoading(false);
        }
      }

      setLoading(true);
      loadInformation();

      const timer = setInterval(loadInformation, 10000);

      return () => {
        active = false;
        clearInterval(timer);
      };
    }, [busId, retry])
  );

  const stops = Array.isArray(eta)
    ? eta
    : eta?.stops || eta?.eta || eta?.etas || [];

  const trafficData = traffic?.traffic || traffic;

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Arrival Information</Text>

      {loading && <ActivityIndicator size="small" />}

      {error ? (
        <View>
          <Text style={styles.error}>{error}</Text>

          <Pressable
            style={styles.button}
            onPress={() => setRetry(value => value + 1)}
          >
            <Text style={styles.buttonText}>Retry</Text>
          </Pressable>
        </View>
      ) : null}

      {Array.isArray(stops) && stops.map((stop, index) => (
        <View
          key={String(stop.stopId ?? index)}
          style={styles.row}
        >
          <Text style={styles.name}>
            {stop.stopName || stop.name || 'Bus stop'}
          </Text>

          <Text style={styles.time}>
            {(stop.adjustedEtaMinutes ??
              stop.etaMinutes) != null
              ? (stop.adjustedEtaMinutes ??
                 stop.etaMinutes) + ' min'
              : 'Unavailable'}
          </Text>
        </View>
      ))}

      {!loading && !error &&
        (!Array.isArray(stops) || stops.length === 0) && (
          <Text>No arrival information available.</Text>
      )}

      <Text style={styles.title}>Traffic Information</Text>

      {trafficData && (
        <View>
          <Text style={styles.text}>
            Condition: {
              trafficData.condition ||
              trafficData.trafficLevel ||
              trafficData.level ||
              'Unavailable'
            }
          </Text>

          <Text style={styles.text}>
            Delay: {
              trafficData.delayMinutes != null
                ? trafficData.delayMinutes + ' min'
                : 'Unavailable'
            }
          </Text>
        </View>
      )}

      <Text style={styles.note}>
        {error
          ? 'Displayed information may be outdated.'
          : 'Refreshes every 10 seconds.'}
      </Text>

      <Text style={styles.note}>
        Estimated arrival and simulated traffic data.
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
    marginTop: 10,
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eeeeee',
  },
  name: {
    fontSize: 15,
    flex: 1,
  },
  time: {
    fontWeight: 'bold',
    color: '#15803d',
  },
  text: {
    fontSize: 15,
    marginBottom: 8,
  },
  note: {
    fontSize: 12,
    color: '#666666',
    marginTop: 10,
  },
  error: {
    color: '#dc2626',
    marginBottom: 10,
  },
  button: {
    backgroundColor: '#2563eb',
    padding: 10,
    borderRadius: 8,
  },
  buttonText: {
    color: '#FFFFFF',
    textAlign: 'center',
  },
});
