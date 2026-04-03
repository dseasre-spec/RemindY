// src/screens/HomeScreen.js
// ─────────────────────────────────────────────────────────────
// Main screen: TopBar + Category Tabs + Card Deck + Quick Entry
// ─────────────────────────────────────────────────────────────

import React, {
  useState,
  useEffect,
  useCallback,
  useRef,
} from 'react';
import {
  View,
  StyleSheet,
  StatusBar,
  Animated,
  Text,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import TopBar     from '../components/TopBar';
import BottomBar  from '../components/BottomBar';
import CardDeck   from '../components/CardDeck';
import QuickEntry from '../components/QuickEntry';

import {
  loadTasks,
  addTask,
  updateTask,
  deleteTask,
  CATEGORIES,
} from '../utils/storage';
import { cancelNotification } from '../utils/notifications';

export default function HomeScreen({ navigation }) {
  const [tasks,     setTasks]     = useState([]);
  const [activeTab, setActiveTab] = useState(CATEGORIES.EVERY);
  const [loading,   setLoading]   = useState(true);

  // Toast notification
  const toastOpacity = useRef(new Animated.Value(0)).current;
  const [toastMsg, setToastMsg] = useState('');

  // ── Load persisted tasks on mount ──────────────────────────
  useEffect(() => {
    (async () => {
      const stored = await loadTasks();
      setTasks(stored);
      setLoading(false);
    })();
  }, []);

  // ── Toast helper ───────────────────────────────────────────
  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    Animated.sequence([
      Animated.timing(toastOpacity, { toValue: 1, duration: 200, useNativeDriver: true }),
      Animated.delay(1800),
      Animated.timing(toastOpacity, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start();
  }, [toastOpacity]);

  // ── Filtered tasks for active tab ──────────────────────────
  const filteredTasks = tasks.filter(t => {
    if (activeTab === CATEGORIES.EVERY) return !t.completed;
    return t.category === activeTab && !t.completed;
  });

  // ── Tab counts (only incomplete) ──────────────────────────
  const counts = Object.values(CATEGORIES).reduce((acc, cat) => {
    acc[cat] = tasks.filter(t => t.category === cat && !t.completed).length;
    return acc;
  }, {});

  // ── Add quick task (always "every" category) ───────────────
  const handleQuickSave = useCallback(async (text) => {
    const newTask = await addTask({
      text,
      category: CATEGORIES.EVERY,
      priority: 'normal',
    });
    setTasks(prev => [newTask, ...prev]);
    showToast('✅ تمت الإضافة');
  }, [showToast]);

  // ── Complete a task ────────────────────────────────────────
  const handleComplete = useCallback(async (taskId) => {
    await updateTask(taskId, { completed: true, completedAt: new Date().toISOString() });
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, completed: true } : t));
    showToast('🎉 تم إنجاز المهمة!');
  }, [showToast]);

  // ── Delete a task ──────────────────────────────────────────
  const handleDelete = useCallback(async (taskId) => {
    const task = tasks.find(t => t.id === taskId);
    if (task?.notifId) await cancelNotification(task.notifId);
    await deleteTask(taskId);
    setTasks(prev => prev.filter(t => t.id !== taskId));
    showToast('🗑 تم الحذف');
  }, [tasks, showToast]);

  // ── Open settings ──────────────────────────────────────────
  const openSettings = useCallback(() => {
    navigation.navigate('Settings');
  }, [navigation]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>تذكيري…</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor="#222222" />

      {/* Top Bar */}
      <TopBar
        onSettingsPress={openSettings}
        notifCount={counts[CATEGORIES.FIRE_ZONE] ?? 0}
      />

      {/* Card Deck */}
      <View style={styles.deckArea}>
        <CardDeck
          tasks={filteredTasks}
          onComplete={handleComplete}
          onDelete={handleDelete}
        />
      </View>

      {/* Quick Entry */}
      <QuickEntry onSave={handleQuickSave} />

      {/* Bottom Bar */}
      <BottomBar
        activeTab={activeTab}
        onTabPress={setActiveTab}
        counts={counts}
      />

      {/* Toast */}
      <Animated.View style={[styles.toast, { opacity: toastOpacity }]}>
        <Text style={styles.toastText}>{toastMsg}</Text>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex:            1,
    backgroundColor: '#222222',
  },
  loadingContainer: {
    flex:            1,
    backgroundColor: '#222222',
    alignItems:      'center',
    justifyContent:  'center',
  },
  loadingText: {
    color:     '#7ACBFF',
    fontSize:  28,
    fontWeight: '700',
  },
  deckArea: {
    flex:    1,
    padding: 20,
    paddingBottom: 50,
  },
  toast: {
    position:        'absolute',
    bottom:          130,
    alignSelf:       'center',
    backgroundColor: '#2C2C2C',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius:    20,
    borderWidth:     1,
    borderColor:     'rgba(122,203,255,0.25)',
    shadowColor:     '#000',
    shadowOffset:    { width: 0, height: 4 },
    shadowOpacity:   0.4,
    shadowRadius:    8,
    elevation:       6,
  },
  toastText: {
    color:    '#E9F5FD',
    fontSize: 14,
    fontWeight: '600',
  },
});
