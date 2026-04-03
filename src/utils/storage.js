// src/utils/storage.js
// ─────────────────────────────────────────────────────────────
// AsyncStorage helpers for tasks, settings & push token cache
// ─────────────────────────────────────────────────────────────

import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  TASKS:       'remindy:tasks',
  SETTINGS:    'remindy:settings',
  PUSH_TOKEN:  'remindy:pushToken',
};

// ─── Default shapes ──────────────────────────────────────────
export const DEFAULT_SETTINGS = {
  theme:               'dark',         // 'dark' | 'light'
  notificationsEnabled: true,
  language:            'ar',
  haptics:             true,
};

export const CATEGORIES = {
  EVERY:     'every',
  FIRE_ZONE: 'fireZone',
  IDEAS:     'ideas',
  NOTES:     'notes',
};

// ─── Tasks ───────────────────────────────────────────────────
export async function loadTasks() {
  try {
    const raw = await AsyncStorage.getItem(KEYS.TASKS);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('[Storage] loadTasks error:', e);
    return [];
  }
}

export async function saveTasks(tasks) {
  try {
    await AsyncStorage.setItem(KEYS.TASKS, JSON.stringify(tasks));
  } catch (e) {
    console.error('[Storage] saveTasks error:', e);
  }
}

export async function addTask(task) {
  const tasks = await loadTasks();
  const newTask = {
    id:           Date.now().toString(),
    createdAt:    new Date().toISOString(),
    completed:    false,
    notifId:      null,
    ...task,
  };
  tasks.unshift(newTask);
  await saveTasks(tasks);
  return newTask;
}

export async function updateTask(taskId, updates) {
  const tasks = await loadTasks();
  const idx = tasks.findIndex(t => t.id === taskId);
  if (idx === -1) return null;
  tasks[idx] = { ...tasks[idx], ...updates };
  await saveTasks(tasks);
  return tasks[idx];
}

export async function deleteTask(taskId) {
  const tasks = await loadTasks();
  const filtered = tasks.filter(t => t.id !== taskId);
  await saveTasks(filtered);
}

export async function getTasksByCategory(category) {
  const tasks = await loadTasks();
  return tasks.filter(t => t.category === category);
}

// ─── Settings ────────────────────────────────────────────────
export async function loadSettings() {
  try {
    const raw = await AsyncStorage.getItem(KEYS.SETTINGS);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
  } catch (e) {
    console.error('[Storage] loadSettings error:', e);
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(settings) {
  try {
    await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  } catch (e) {
    console.error('[Storage] saveSettings error:', e);
  }
}

export async function updateSetting(key, value) {
  const settings = await loadSettings();
  const updated = { ...settings, [key]: value };
  await saveSettings(updated);
  return updated;
}

// ─── Push Token ──────────────────────────────────────────────
export async function cachePushToken(token) {
  try {
    await AsyncStorage.setItem(KEYS.PUSH_TOKEN, token);
  } catch (e) {
    console.error('[Storage] cachePushToken error:', e);
  }
}

export async function getCachedPushToken() {
  try {
    return await AsyncStorage.getItem(KEYS.PUSH_TOKEN);
  } catch (e) {
    return null;
  }
}

// ─── Full reset (for dev/debug) ──────────────────────────────
export async function clearAllData() {
  await AsyncStorage.multiRemove(Object.values(KEYS));
  console.log('[Storage] All data cleared.');
}
