import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';

export default function HomeScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        Real-Time Vehicle Tracking
      </Text>

      <Text style={styles.subtitle}>
        Smart Bus Transportation System
      </Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>
          Welcome to Bus Tracker
        </Text>

        <Text style={styles.description}>
          Track buses, check routes and view
          estimated arrival times.
        </Text>

        {/* Navigate to the bus list */}
        <Pressable
          style={styles.button}
          onPress={() => navigation.navigate('BusList')}
        >
          <Text style={styles.buttonText}>View All Buses →</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    padding: 20,
    paddingTop: 60,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  subtitle: {
    fontSize: 15,
    color: '#64748B',
    marginTop: 8,
    marginBottom: 25,
  },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 12,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  description: {
    fontSize: 16,
    color: '#475569',
    lineHeight: 24,
  },
  button: {
    marginTop: 20,
    backgroundColor: '#1a73e8',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
});
