import { useEffect } from 'react';
import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function scheduleActivityNotifications(pauseMinutes = 0, intervalMinutes = 30) {
  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== 'granted') return;

  await Notifications.cancelAllScheduledNotificationsAsync();

  const now = Date.now();
  const pauseMs = pauseMinutes * 60 * 1000;

  for (let i = 1; i <= 60; i++) {
    const triggerDate = new Date(now + pauseMs + i * intervalMinutes * 60 * 1000);

    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Time to check in!",
        body: "What have you been up to recently?",
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: triggerDate
      },
    });
  }
}

const useDailyNotification = () => {
  useEffect(() => {
    const requestPermissions = async () => {
      const { status } = await Notifications.requestPermissionsAsync();
      if (status !== 'granted') {
        console.warn('Notification permissions not granted');
      }
    };

    requestPermissions();
  }, []);
};

export default useDailyNotification;


