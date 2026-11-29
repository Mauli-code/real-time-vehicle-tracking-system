import { useEffect } from 'react';
import { Alert } from 'react-native';
import * as Notifications from 'expo-notifications';

import { getBusById } from '../services/api';

export default function NotificationNavigation({
  navigationRef
}) {
  useEffect(() => {
    let active = true;
    let lastHandled = null;

    async function handleNotification(response) {
      if (!response || !active) return;

      const request = response.notification.request;
      const data = request.content.data;

      if (data?.type !== 'bus-arrival') return;
      if (data.busId == null) return;
      if (lastHandled === request.identifier) return;
      if (!navigationRef.isReady()) return;

      lastHandled = request.identifier;

      try {
        const bus = await getBusById(data.busId);

        if (!bus || bus.id == null) {
          throw new Error('Bus information unavailable.');
        }

        if (active && navigationRef.isReady()) {
          navigationRef.navigate('BusDetails', { bus });

          await Notifications.clearLastNotificationResponseAsync();
        }
      } catch (error) {
        lastHandled = null;

        if (active) {
          Alert.alert(
            'Unable to open bus',
            error.message || 'Please try again.',
            [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Retry',
                onPress: () => handleNotification(response),
              },
            ]
          );
        }
      }
    }

    const subscription =
      Notifications.addNotificationResponseReceivedListener(
        handleNotification
      );

    const timer = setTimeout(async () => {
      try {
        const response =
          await Notifications.getLastNotificationResponseAsync();

        await handleNotification(response);
      } catch (error) {
        console.log('Notification error:', error.message);
      }
    }, 1000);

    return () => {
      active = false;
      clearTimeout(timer);
      subscription.remove();
    };
  }, [navigationRef]);

  return null;
}
