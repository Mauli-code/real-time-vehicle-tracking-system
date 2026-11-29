import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function enableNotifications() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(
      'bus-alerts',
      {
        name: 'Bus Arrival Alerts',
        importance: Notifications.AndroidImportance.HIGH,
        sound: 'default',
      }
    );
  }

  let permission =
    await Notifications.getPermissionsAsync();

  if (!permission.granted && permission.canAskAgain) {
    permission =
      await Notifications.requestPermissionsAsync();
  }

  return permission;
}

export async function sendTestNotification() {
  const permission = await enableNotifications();

  if (!permission.granted) {
    throw new Error('Notification permission denied.');
  }

  return Notifications.scheduleNotificationAsync({
    content: {
      title: 'Bus Tracking',
      body: 'Bus arrival notifications are working.',
      sound: 'default',
      data: {
        type: 'test',
      },
    },
    trigger: Platform.OS === 'android'
      ? { channelId: 'bus-alerts' }
      : null,
  });
}
