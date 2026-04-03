// App.js
// ─────────────────────────────────────────────────────────────
// Root: NavigationContainer + OTA startup check + Push setup
// ─────────────────────────────────────────────────────────────

import 'react-native-gesture-handler';      // must be first import
import React, { useEffect, useRef, useState } from 'react';
import { StatusBar, LogBox, Text } from 'react-native';
import { NavigationContainer }   from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider }       from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

// ── Screens ──────────────────────────────────────────────────
import HomeScreen     from './src/screens/HomeScreen';
import SettingsScreen from './src/screens/SettingsScreen';

// ── Utilities ────────────────────────────────────────────────
import { checkForUpdatesOnStartup }        from './src/utils/updates';
import {
  registerForPushNotificationsAsync,
  addNotificationReceivedListener,
  addNotificationResponseListener,
  getLastNotificationResponse,
} from './src/utils/notifications';
import { cachePushToken } from './src/utils/storage';

// Suppress known non-critical warnings in development
LogBox.ignoreLogs([
  'ViewPropTypes will be removed',
  'ColorPropType will be removed',
]);

const Stack = createNativeStackNavigator();

export default function App() {
  const [appReady, setAppReady] = useState(false);

  // Refs to hold active notification subscriptions
  const notifReceivedSub  = useRef(null);
  const notifResponseSub  = useRef(null);

  // ── Bootstrap: OTA + Push ─────────────────────────────────
  useEffect(() => {
    async function bootstrap() {
      // 1. Check for OTA update silently on startup
      await checkForUpdatesOnStartup();

      // 2. Register for push notifications & cache token
      try {
        const token = await registerForPushNotificationsAsync();
        if (token) {
          await cachePushToken(token);
          // Token is also logged inside registerForPushNotificationsAsync()
        }
      } catch (err) {
        console.warn('[App] Push registration error:', err);
      }

      // 3. Handle background notification tap (app launched via notification)
      try {
        const lastResponse = await getLastNotificationResponse();
        if (lastResponse) {
          console.log(
            '[Notifications] App opened via notification:',
            lastResponse.notification.request.content
          );
          // TODO: navigate to relevant task based on lastResponse.notification.request.data
        }
      } catch (_) {}

      setAppReady(true);
    }

    bootstrap();
  }, []);

  // ── Notification listeners ────────────────────────────────
  useEffect(() => {
    // Foreground notification RECEIVED
    notifReceivedSub.current = addNotificationReceivedListener(notification => {
      console.log('[Notifications] Foreground received:', notification);
      // You can show an in-app banner here
    });

    // Notification TAPPED (works in foreground & background)
    notifResponseSub.current = addNotificationResponseListener(response => {
      const data = response.notification.request.content.data;
      console.log('[Notifications] User tapped notification, data:', data);
      // TODO: navigate to specific task via navigationRef if data.taskId exists
    });

    return () => {
      // Clean up listeners on unmount
      notifReceivedSub.current?.remove();
      notifResponseSub.current?.remove();
    };
  }, []);

  // ── Splash / loading guard ────────────────────────────────
  if (!appReady) return null;

  // ── App shell ─────────────────────────────────────────────
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar barStyle="light-content" backgroundColor="#222222" />
        <NavigationContainer
          theme={{
            dark:   true,
            colors: {
              primary:      '#7ACBFF',
              background:   '#222222',
              card:         '#222222',
              text:         '#E9F5FD',
              border:       'rgba(122,203,255,0.12)',
              notification: '#FF5F6C',
            },
          }}
        >
          <Stack.Navigator
            initialRouteName="Home"
            screenOptions={{
              headerShown:        false,
              animation:          'slide_from_right',
              contentStyle:       { backgroundColor: '#222222' },
              gestureEnabled:     true,
              gestureDirection:   'horizontal',
            }}
          >
            <Stack.Screen name="Home"     component={HomeScreen}     />
            <Stack.Screen
              name="Settings"
              component={SettingsScreen}
              options={{ animation: 'slide_from_bottom' }}
            />
          </Stack.Navigator>
        </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
