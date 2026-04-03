// src/utils/updates.js
// ─────────────────────────────────────────────────────────────
// Over-The-Air update helpers using expo-updates
// ─────────────────────────────────────────────────────────────

import * as Updates from 'expo-updates';
import { Alert } from 'react-native';

/**
 * Automatically called on app startup.
 * Silently fetches + applies an update if available, then reloads.
 */
export async function checkForUpdatesOnStartup() {
  if (__DEV__) {
    console.log('[Updates] Skipping OTA check in dev mode.');
    return;
  }

  try {
    const update = await Updates.checkForUpdateAsync();

    if (update.isAvailable) {
      console.log('[Updates] New update found — fetching…');
      await Updates.fetchUpdateAsync();
      // Reload automatically after fetching
      await Updates.reloadAsync();
    } else {
      console.log('[Updates] App is up to date.');
    }
  } catch (error) {
    // Non-blocking — never crash the app because of an update check
    console.warn('[Updates] Error checking for update:', error);
  }
}

/**
 * Manually triggered from the Settings screen.
 * Shows an Alert with the result.
 */
export async function manualCheckForUpdates(setChecking) {
  if (__DEV__) {
    Alert.alert('وضع التطوير', 'تحديثات OTA غير متاحة في وضع التطوير.');
    return;
  }

  setChecking(true);
  try {
    const update = await Updates.checkForUpdateAsync();

    if (update.isAvailable) {
      Alert.alert(
        '🎉 تحديث جديد',
        'تم العثور على تحديث. سيتم إعادة تشغيل التطبيق بعد التثبيت.',
        [
          { text: 'لاحقاً', style: 'cancel' },
          {
            text: 'تحديث الآن',
            onPress: async () => {
              await Updates.fetchUpdateAsync();
              await Updates.reloadAsync();
            },
          },
        ]
      );
    } else {
      Alert.alert('✅ التطبيق محدّث', 'لديك أحدث إصدار من تذكيري.');
    }
  } catch (error) {
    Alert.alert('خطأ', 'تعذّر التحقق من التحديثات. حاول مجدداً لاحقاً.');
    console.error('[Updates] Manual check error:', error);
  } finally {
    setChecking(false);
  }
}

/**
 * Returns metadata about the currently running build.
 */
export function getUpdateInfo() {
  return {
    updateId:       Updates.updateId ?? 'N/A (embedded bundle)',
    channel:        Updates.channel  ?? 'N/A',
    runtimeVersion: Updates.runtimeVersion ?? 'N/A',
    isEmbedded:     Updates.isEmbeddedLaunch,
  };
}
