// BusListScreen.js
// Displays a list of buses using React Native FlatList.
// Data is temporary sample data — clearly labelled as demo.
// Will be replaced with live API data in a later commit.

import React from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  SafeAreaView,
  Pressable,
} from 'react-native';

// Sample bus data — DEMO ONLY, not real HRTC schedules
const SAMPLE_BUSES = [
  {
    id: 'BUS001',
    busNumber: 'HP-01-1234',
    source: 'Shimla',
    destination: 'Manali',
    status: 'Running',
  },
  {
    id: 'BUS002',
    busNumber: 'HP-01-5678',
    source: 'Shimla',
    destination: 'Solan',
    status: 'Running',
  },
  {
    id: 'BUS003',
    busNumber: 'HP-07-4321',
    source: 'Dharamshala',
    destination: 'Kangra',
    status: 'Unavailable',
  },
  {
    id: 'BUS004',
    busNumber: 'HP-03-9900',
    source: 'Mandi',
    destination: 'Kullu',
    status: 'Running',
  },
  {
    id: 'BUS005',
    busNumber: 'HP-02-7755',
    source: 'Bilaspur',
    destination: 'Hamirpur',
    status: 'Scheduled',
  },
];

// StatusBadge — shows a colour-coded pill for bus status
function StatusBadge({ status }) {
  const colour =
    status === 'Running'     ? '#16a34a' :
    status === 'Scheduled'   ? '#1a73e8' :
    status === 'Arrived'     ? '#0369a1' :
    /* Unavailable */           '#dc2626';

  return (
    <View style={[styles.badge, { backgroundColor: colour + '20', borderColor: colour }]}>
      <Text style={[styles.badgeText, { color: colour }]}>{status}</Text>
    </View>
  );
}

// BusCard — renders one bus item; tappable to open BusDetailsScreen
function BusCard({ bus, onPress }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}>
      <View style={styles.cardHeader}>
        <Text style={styles.busNumber}>{bus.busNumber}</Text>
        <StatusBadge status={bus.status} />
      </View>
      <Text style={styles.route}>
        {bus.source}
        <Text style={styles.arrow}> → </Text>
        {bus.destination}
      </Text>
      <Text style={styles.busId}>ID: {bus.id}  •  Tap for details</Text>
    </Pressable>
  );
}

// BusListScreen — main screen exported and used in App.js
export default function BusListScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.container}>

      {/* Screen title */}
      <View style={styles.header}>
        <Text style={styles.title}>🚌 Bus List</Text>
        <Text style={styles.subtitle}>Himachal Pradesh — Demo Data</Text>
      </View>

      {/* Bus list */}
      <FlatList
        data={SAMPLE_BUSES}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <BusCard
            bus={item}
            onPress={() => navigation.navigate('BusDetails', { bus: item })}
          />
        )}
        contentContainerStyle={styles.listContent}
        // Show a message when the list is empty
        ListEmptyComponent={
          <Text style={styles.emptyText}>No buses available.</Text>
        }
        // Small separator between cards
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />

      {/* Demo data notice at the bottom */}
      <Text style={styles.notice}>
        ⚠️ Sample data only — not official HRTC schedules
      </Text>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f4f8',
  },
  header: {
    backgroundColor: '#1a73e8',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
  },
  subtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 2,
  },
  listContent: {
    padding: 16,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 16,
    borderWidth: 1,
    borderColor: '#dde3ec',
  },
  cardPressed: {
    opacity: 0.75,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  busNumber: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1a73e8',
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  route: {
    fontSize: 15,
    fontWeight: '600',
    color: '#222',
    marginBottom: 4,
  },
  arrow: {
    color: '#1a73e8',
  },
  busId: {
    fontSize: 12,
    color: '#888',
  },
  separator: {
    height: 12,
  },
  emptyText: {
    textAlign: 'center',
    color: '#888',
    marginTop: 40,
    fontSize: 15,
  },
  notice: {
    textAlign: 'center',
    fontSize: 12,
    color: '#999',
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#dde3ec',
  },
});
