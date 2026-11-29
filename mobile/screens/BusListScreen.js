import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Pressable,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

import { getBuses } from '../services/api';

export default function BusListScreen({ navigation }) {
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadBuses() {
    setLoading(true);
    setError('');

    try {
      const data = await getBuses();
      setBuses(data);
    } catch (error) {
      setError(error.message || 'Unable to connect to the server.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBuses();
  }, []);

  if (loading && buses.length === 0) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563EB" />
        <Text style={styles.message}>Loading buses...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Available Buses</Text>
      <Text style={styles.subtitle}>
        Connected bus information (demo data)
      </Text>

      {error ? (
        <View style={styles.errorBox}>
          <Text style={styles.error}>{error}</Text>
          <Pressable
            style={styles.button}
            onPress={loadBuses}
            disabled={loading}
          >
            <Text style={styles.buttonText}>Retry</Text>
          </Pressable>
        </View>
      ) : null}

      <FlatList
        data={buses}
        keyExtractor={(item) => String(item.id)}
        refreshing={loading}
        onRefresh={loadBuses}
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            accessibilityRole="button"
            onPress={() =>
              navigation.navigate('BusDetails', { bus: item })
            }
          >
            <Text style={styles.busNumber}>
              {item.busNumber}
            </Text>

            <Text style={styles.route}>
              {item.source} → {item.destination}
            </Text>

            <Text style={styles.status}>
              Status: {item.status || 'Unknown'}
            </Text>
          </Pressable>
        )}
        ListEmptyComponent={
          !error ? <Text>No buses available.</Text> : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#F1F5F9',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  subtitle: {
    color: '#64748B',
    marginTop: 5,
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 12,
    marginBottom: 12,
  },
  busNumber: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  route: {
    fontSize: 16,
    marginTop: 8,
    color: '#475569',
  },
  status: {
    marginTop: 8,
    color: '#15803D',
  },
  message: {
    marginTop: 12,
  },
  errorBox: {
    padding: 15,
    marginBottom: 15,
    backgroundColor: '#FEE2E2',
    borderRadius: 10,
  },
  error: {
    color: '#DC2626',
  },
  button: {
    backgroundColor: '#2563EB',
    padding: 12,
    borderRadius: 8,
    marginTop: 10,
  },
  buttonText: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: 'bold',
  },
});
