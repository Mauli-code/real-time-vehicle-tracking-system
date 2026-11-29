// BusDetailsScreen.js
// Shows full details for one selected bus.
// Receives the bus object via route.params from BusListScreen.

import React from 'react';
import NotificationSettings from '../components/NotificationSettings';
import DeviceLocation from '../components/DeviceLocation';
import ArrivalInfo from '../components/ArrivalInfo';
import LiveLocation from '../components/LiveLocation';
import FavouriteButton from '../components/FavouriteButton';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
} from 'react-native';

export default function BusDetailsScreen({ route }) {
  // Get the bus object passed from the list screen
  // Handle missing data safely — default to an empty object
  const bus = (route && route.params && route.params.bus) || null;

  // If no bus data was passed, show a friendly message
  if (!bus) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>No bus data available.</Text>
      </SafeAreaView>
    );
  }

  // Status colour — same logic as the list screen
  const statusColour =
    bus.status === 'Running'     ? '#16a34a' :
    bus.status === 'Scheduled'   ? '#1a73e8' :
    bus.status === 'Arrived'     ? '#0369a1' :
                                    '#dc2626';

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>

        {/* Header card */}
        <View style={styles.headerCard}>
          <Text style={styles.busNumber}>{bus.busNumber}</Text>
          <View style={[styles.badge, { backgroundColor: statusColour + '20', borderColor: statusColour }]}>
            <Text style={[styles.badgeText, { color: statusColour }]}>{bus.status}</Text>
          </View>
        </View>

        {/* Route line */}
        <View style={styles.card}>
          <Text style={styles.label}>Route</Text>
          <Text style={styles.routeText}>
            {bus.source}
            <Text style={styles.arrow}> → </Text>
            {bus.destination}
          </Text>
        </View>

        {/* Detail rows */}
        <View style={styles.card}>
          <View style={styles.row}>
            <Text style={styles.label}>Bus ID</Text>
            <Text style={styles.value}>{bus.id}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.row}>
            <Text style={styles.label}>Source</Text>
            <Text style={styles.value}>{bus.source}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.row}>
            <Text style={styles.label}>Destination</Text>
            <Text style={styles.value}>{bus.destination}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.row}>
            <Text style={styles.label}>Status</Text>
            <Text style={[styles.value, { color: statusColour }]}>{bus.status}</Text>
          </View>
        </View>

        {bus.id != null && <FavouriteButton busId={bus.id} />}

        {bus.id != null && <LiveLocation busId={bus.id} />}

        {bus.id != null && <ArrivalInfo busId={bus.id} />}

        <DeviceLocation />

        <NotificationSettings />

        {/* Demo data notice */}
        <Text style={styles.notice}>
          ⚠️ Sample data only — not official HRTC information
        </Text>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f4f8',
  },
  content: {
    padding: 16,
  },
  headerCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    borderWidth: 1,
    borderColor: '#dde3ec',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  busNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a73e8',
    flex: 1,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 16,
    borderWidth: 1,
    borderColor: '#dde3ec',
    marginBottom: 16,
  },
  label: {
    fontSize: 12,
    color: '#888',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  routeText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#222',
  },
  arrow: {
    color: '#1a73e8',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
  },
  value: {
    fontSize: 15,
    fontWeight: '500',
    color: '#333',
  },
  divider: {
    height: 1,
    backgroundColor: '#f0f4f8',
  },
  errorText: {
    textAlign: 'center',
    marginTop: 40,
    fontSize: 15,
    color: '#888',
  },
  notice: {
    textAlign: 'center',
    fontSize: 12,
    color: '#999',
    marginTop: 8,
  },
});
