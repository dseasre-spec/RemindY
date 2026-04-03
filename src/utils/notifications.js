// src/utils/notifications.js
// ─────────────────────────────────────────────────────────────
// Push notification setup: token registration + listeners
// ─────────────────────────────────────────────────────────────

import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

// ─── Global handler (foreground) ────────────────────────────
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert:  true,
    shouldPlaySound:  true,
    shouldSetBadge:   true,
  }),
});

// ─── Register for Push Notifications ────────────────────────
/**
 * Requests permission and returns the Expo Push Token.
 * Call once on app mount (e.g. in App.js useEffect).
 */
export async function registerForPushNotificationsAsync() {
  let token;

  // Push notifications only work on physical devices
  if (!Device.isDevice) {
    console.warn('[Notifications] Must use a physical device for push tokens.');
    return null;
  }

  // Create Android notification channel
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('remindy-default', {
      name:            'تذكيري – تنبيهات',
      importance:      Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor:      '#7ACBFF',
      sound:           true,
    });

    await Notifications.setNotificationChannelAsync('remindy-firezone', {
      name:            'تذكيري – المنطقة الحرجة',
      importance:      Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 500, 500, 500],
      lightColor:      '#FF5F6C',
      sound:           true,
    });
  }

  // Check / request permissions
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    console.warn('[Notifications] Permission denied — push token not obtained.');
    return null;
  }

  // Get the Expo project ID from app config
  const projectId =
    Constants?.expoConfig?.extra?.eas?.projectId ??
    Constants?.easConfig?.projectId;

  token = (
    await Notifications.getExpoPushTokenAsync({ projectId })
  ).data;

  // ⬇️  Log the token — copy this to send push messages from your server
  console.log('══════════════════════════════════════════');
  console.log('📲  EXPO PUSH TOKEN:', token);
  console.log('══════════════════════════════════════════');

  return token;
}

// ─── Schedule a local notification ──────────────────────────
/**
 * @param {string} title
 * @param {string} body
 * @param {Date}   triggerDate  - future Date object
 * @param {string} channelId   - 'remindy-default' | 'remindy-firezone'
 */
export async function scheduleLocalNotification(
  title,
  body,
  triggerDate,
  channelId = 'remindy-default'
) {
  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      sound:     true,
      priority:  Notifications.AndroidNotificationPriority.MAX,
      channelId,
      data:      { scheduledAt: new Date().toISOString() },
    },
    trigger: { date: triggerDate },
  });

  console.log(`[Notifications] Scheduled local notification (id=${id})`);
  return id;
}

/**
 * Cancel a single scheduled notification by id.
 */
export async function cancelNotification(notificationId) {
  await Notifications.cancelScheduledNotificationAsync(notificationId);
  console.log(`[Notifications] Cancelled notification (id=${notificationId})`);
}

/**
 * Cancel ALL scheduled notifications.
 */
export async function cancelAllNotifications() {
  await Notifications.cancelAllScheduledNotificationsAsync();
  console.log('[Notifications] All scheduled notifications cancelled.');
}

// ─── Listener helpers ────────────────────────────────────────
/**
 * Subscribe to foreground notification RECEIVED events.
 * Returns the subscription — call .remove() on cleanup.
 */
export function addNotificationReceivedListener(handler) {
  return Notifications.addNotificationReceivedListener(handler);
}

/**
 * Subscribe to notification TAP (response) events.
 * Returns the subscription — call .remove() on cleanup.
 */
export function addNotificationResponseListener(handler) {
  return Notifications.addNotificationResponseReceivedListener(handler);
}

/**
 * Get the last notification that launched the app (background tap).
 */
export async function getLastNotificationResponse() {
  return await Notifications.getLastNotificationResponseAsync();
}
