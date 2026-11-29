import { useEffect } from 'react';
import { AppState } from 'react-native';
import * as Notifications from 'expo-notifications';
import React, { useState } from 'react';

import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Linking,
} from 'react-native';

import {
  enableNotifications,
  sendTestNotification,
} from '../services/notifications';

export default function NotificationSettings() {
  const [status, setStatus] = useState('');
  const [enabled, setEnabled] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [showSettings, setShowSettings] = useState(false);


  useEffect(() => {
    let active = true;

    async function refreshPermission() {
      try {
        const permission =
          await Notifications.getPermissionsAsync();

        if (!active) return;

        setEnabled(permission.granted);
        setShowSettings(
          !permission.granted && !permission.canAskAgain
        );

        setStatus(
          permission.granted
            ? 'Notifications enabled.'
            : 'Notifications are not enabled.'
        );

        setError(false);
      } catch {
        if (active) {
          setError(true);
          setStatus('Unable to check notification permission.');
        }
      }
    }

    refreshPermission();

    const subscription = AppState.addEventListener(
      'change',
      state => {
        if (state === 'active') refreshPermission();
      }
    );

    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  async function requestPermission() {
    setLoading(true);
    setError(false);
    setStatus('');

    try {
      const permission = await enableNotifications();

      setEnabled(permission.granted);
      setShowSettings(
        !permission.granted && !permission.canAskAgain
      );

      if (permission.granted) {
        setStatus('Notifications enabled successfully.');
      } else {
        setError(true);
        setStatus('Notification permission denied.');
      }
    } catch {
      setError(true);
      setStatus('Unable to enable notifications.');
    } finally {
      setLoading(false);
    }
  }

  async function testNotification() {
    setLoading(true);
    setError(false);

    try {
      await sendTestNotification();
      setStatus('Test notification scheduled.');
    } catch (error) {
      setError(true);
      setStatus(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Bus Notifications</Text>

      <Text style={styles.description}>
        Enable notifications to receive bus arrival alerts.
      </Text>

      <Pressable
        style={styles.button}
        disabled={loading}
        onPress={requestPermission}
      >
        <Text style={styles.buttonText}>
          {loading ? 'Please wait...' : 'Enable Notifications'}
        </Text>
      </Pressable>

      {enabled && (
        <Pressable
          style={styles.button}
          disabled={loading}
          onPress={testNotification}
        >
          <Text style={styles.buttonText}>
            Send Test Notification
          </Text>
        </Pressable>
      )}

      {showSettings && (
        <Pressable
          style={styles.button}
          onPress={() => Linking.openSettings().catch(() => {
            setError(true);
            setStatus('Please open device settings manually.');
          })}
        >
          <Text style={styles.buttonText}>
            Open Settings
          </Text>
        </Pressable>
      )}

      {status ? (
        <Text style={error ? styles.error : styles.success}>
          {status}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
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
    marginBottom: 10,
  },
  description: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 10,
  },
  button: {
    backgroundColor: '#2563eb',
    padding: 12,
    borderRadius: 8,
    marginTop: 10,
  },
  buttonText: {
    color: '#ffffff',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  success: {
    color: '#15803d',
    marginTop: 12,
  },
  error: {
    color: '#dc2626',
    marginTop: 12,
  },
});
