import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { getBusETA } from './api';
import { getFavourites } from './storage';

const ALERT_KEY = 'sentArrivalAlerts';
const ALERT_LIMIT = 5;
const ALERT_COOLDOWN = 30 * 60 * 1000;

let checking = false;

export async function checkArrivalAlerts(viewingBusId) {
  if (checking) return;

  checking = true;

  try {
    const permission =
      await Notifications.getPermissionsAsync();

    if (!permission.granted) return;

    const favourites = await getFavourites();

    const saved = await AsyncStorage.getItem(ALERT_KEY);
    const alerts = saved ? JSON.parse(saved) : {};

    const now = Date.now();

    for (const key of Object.keys(alerts)) {
      if (now - alerts[key] >= ALERT_COOLDOWN) {
        delete alerts[key];
      }
    }

    for (const busId of favourites) {
      if (String(busId) === String(viewingBusId)) {
        continue;
      }

      try {
        const data = await getBusETA(busId);

        const stops = Array.isArray(data)
          ? data
          : data?.stops || data?.eta || data?.etas || [];

        if (!Array.isArray(stops)) continue;

        const upcoming = stops.find(stop => {
          const minutes =
            stop.adjustedEtaMinutes ?? stop.etaMinutes;

          return minutes != null &&
            Number.isFinite(Number(minutes)) &&
            Number(minutes) > 0 &&
            Number(minutes) <= ALERT_LIMIT;
        });

        if (!upcoming) continue;

        const stopName =
          upcoming.stopName || upcoming.name || 'bus stop';

        const stopId = upcoming.stopId ?? stopName;

        const key = String(busId) + ':' + String(stopId);

        if (alerts[key]) continue;

        const minutes =
          upcoming.adjustedEtaMinutes ??
          upcoming.etaMinutes;

        await Notifications.scheduleNotificationAsync({
          content: {
            title: 'Bus Arrival Alert',
            body: 'Bus ' + (data.busNumber || busId) +
              ' may reach ' + stopName +
              ' in ' + Math.ceil(Number(minutes)) + ' min.',
            sound: 'default',
            data: {
              type: 'bus-arrival',
              busId: String(busId),
              stopId: String(stopId),
            },
          },
          trigger: Platform.OS === 'android'
            ? { channelId: 'bus-alerts' }
            : null,
        });

        alerts[key] = Date.now();

        await AsyncStorage.setItem(
          ALERT_KEY,
          JSON.stringify(alerts)
        );

      } catch (error) {
        console.log('Arrival check failed:', error.message);
      }
    }

    await AsyncStorage.setItem(
      ALERT_KEY,
      JSON.stringify(alerts)
    );

  } finally {
    checking = false;
  }
}
