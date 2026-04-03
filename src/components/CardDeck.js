// src/components/CardDeck.js
// ─────────────────────────────────────────────────────────────
// Swipeable stacked card deck built with Reanimated 3 +
// react-native-gesture-handler (both pre-installed in Expo 51)
// ─────────────────────────────────────────────────────────────

import React, { useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import {
  GestureDetector,
  Gesture,
} from 'react-native-gesture-handler';
import {
  CheckCircle2,
  Trash2,
  Clock,
  Flame,
  Lightbulb,
  StickyNote,
  RefreshCw,
} from 'lucide-react-native';
import { CATEGORIES } from '../utils/storage';

const { width: SCREEN_W } = Dimensions.get('window');
const SWIPE_THRESHOLD = SCREEN_W * 0.35;
const CARD_W           = SCREEN_W - 40;

// ─── Category config ──────────────────────────────────────────
const CATEGORY_CONFIG = {
  [CATEGORIES.EVERY]:     { color: '#7ACBFF', Icon: RefreshCw,  label: 'كل شيء'     },
  [CATEGORIES.FIRE_ZONE]: { color: '#FF5F6C', Icon: Flame,       label: 'منطقة النار' },
  [CATEGORIES.IDEAS]:     { color: '#F8E099', Icon: Lightbulb,   label: 'أفكار'       },
  [CATEGORIES.NOTES]:     { color: '#718E6C', Icon: StickyNote,  label: 'ملاحظات'     },
};

// ─── Single swipeable card ────────────────────────────────────
function SwipeCard({ task, onComplete, onDelete, stackIndex }) {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const rotation   = useSharedValue(0);
  const opacity    = useSharedValue(1);

  const cfg = CATEGORY_CONFIG[task.category] ?? CATEGORY_CONFIG[CATEGORIES.EVERY];

  // ── Dismiss animation helper ──────────────────────────────
  const dismissCard = useCallback(
    (direction, callback) => {
      const toX    = direction * SCREEN_W * 1.5;
      const toAngle = direction * 30;

      translateX.value = withTiming(toX,    { duration: 300 });
      rotation.value   = withTiming(toAngle, { duration: 300 });
      opacity.value    = withTiming(0,       { duration: 300 }, () => {
        runOnJS(callback)();
      });
    },
    [translateX, rotation, opacity]
  );

  // ── Pan gesture ───────────────────────────────────────────
  const pan = Gesture.Pan()
    .onUpdate(e => {
      translateX.value = e.translationX;
      translateY.value = e.translationY * 0.3;
      rotation.value   = interpolate(
        e.translationX,
        [-SCREEN_W / 2, 0, SCREEN_W / 2],
        [-18, 0, 18],
        Extrapolation.CLAMP
      );
    })
    .onEnd(e => {
      if (e.translationX > SWIPE_THRESHOLD) {
        // Swipe right → complete
        runOnJS(dismissCard)(1, () => onComplete(task.id));
      } else if (e.translationX < -SWIPE_THRESHOLD) {
        // Swipe left → delete
        runOnJS(dismissCard)(-1, () => onDelete(task.id));
      } else {
        // Snap back
        translateX.value = withSpring(0, { damping: 14 });
        translateY.value = withSpring(0, { damping: 14 });
        rotation.value   = withSpring(0, { damping: 14 });
      }
    });

  // ── Animated styles ───────────────────────────────────────
  const cardStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { rotate:     `${rotation.value}deg` },
      // Stack depth scaling
      { scale: interpolate(stackIndex, [0, 3], [1, 0.88], Extrapolation.CLAMP) },
    ],
    opacity:   opacity.value,
    // Stack Y offset
    top: stackIndex * 10,
  }));

  // ── Swipe hint overlays ───────────────────────────────────
  const completeOpacity = useAnimatedStyle(() => ({
    opacity: interpolate(
      translateX.value,
      [0, SWIPE_THRESHOLD],
      [0, 1],
      Extrapolation.CLAMP
    ),
  }));
  const deleteOpacity = useAnimatedStyle(() => ({
    opacity: interpolate(
      translateX.value,
      [-SWIPE_THRESHOLD, 0],
      [1, 0],
      Extrapolation.CLAMP
    ),
  }));

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[styles.card, cardStyle, { zIndex: 10 - stackIndex }]}>
        {/* Swipe RIGHT → done overlay */}
        <Animated.View style={[styles.swipeOverlay, styles.completeOverlay, completeOpacity]}>
          <CheckCircle2 size={40} color="#fff" />
          <Text style={styles.overlayText}>تم!</Text>
        </Animated.View>

        {/* Swipe LEFT → delete overlay */}
        <Animated.View style={[styles.swipeOverlay, styles.deleteOverlay, deleteOpacity]}>
          <Trash2 size={40} color="#fff" />
          <Text style={styles.overlayText}>حذف</Text>
        </Animated.View>

        {/* Category tag */}
        <View style={[styles.categoryTag, { backgroundColor: cfg.color + '22', borderColor: cfg.color + '55' }]}>
          <cfg.Icon size={11} color={cfg.color} strokeWidth={2} />
          <Text style={[styles.categoryText, { color: cfg.color }]}>{cfg.label}</Text>
        </View>

        {/* Task content */}
        <Text style={styles.taskText} numberOfLines={4}>{task.text}</Text>

        {/* Due time (if any) */}
        {task.dueAt && (
          <View style={styles.dueRow}>
            <Clock size={12} color="rgba(233,245,253,0.5)" />
            <Text style={styles.dueText}>
              {new Date(task.dueAt).toLocaleString('ar-IQ', {
                month: 'short', day: 'numeric',
                hour:  '2-digit', minute: '2-digit',
              })}
            </Text>
          </View>
        )}

        {/* Quick action buttons */}
        <View style={styles.actionRow}>
          <TouchableOpacity
            onPress={() => dismissCard(1, () => onComplete(task.id))}
            style={[styles.actionBtn, { backgroundColor: '#718E6C33' }]}
          >
            <CheckCircle2 size={16} color="#718E6C" />
            <Text style={[styles.actionLabel, { color: '#718E6C' }]}>تم</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => dismissCard(-1, () => onDelete(task.id))}
            style={[styles.actionBtn, { backgroundColor: '#FF5F6C22' }]}
          >
            <Trash2 size={16} color="#FF5F6C" />
            <Text style={[styles.actionLabel, { color: '#FF5F6C' }]}>حذف</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

// ─── Deck container ───────────────────────────────────────────
export default function CardDeck({ tasks, onComplete, onDelete, emptyLabel }) {
  const visibleTasks = tasks.slice(0, 5); // show up to 5 stacked

  if (visibleTasks.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyEmoji}>✨</Text>
        <Text style={styles.emptyTitle}>لا توجد مهام</Text>
        <Text style={styles.emptySubtitle}>{emptyLabel ?? 'أضف مهمة جديدة من الأسفل'}</Text>
      </View>
    );
  }

  return (
    <View style={styles.deck}>
      {/* Render in reverse so top card is last (highest z-index) */}
      {[...visibleTasks].reverse().map((task, revIdx) => {
        const stackIndex = visibleTasks.length - 1 - revIdx;
        return (
          <SwipeCard
            key={task.id}
            task={task}
            onComplete={onComplete}
            onDelete={onDelete}
            stackIndex={stackIndex}
          />
        );
      })}

      {/* Swipe hint */}
      {visibleTasks.length > 0 && (
        <View style={styles.hint}>
          <Text style={styles.hintText}>← حذف · اسحب · تم →</Text>
        </View>
      )}
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────
const styles = StyleSheet.create({
  deck: {
    flex:           1,
    alignItems:     'center',
    justifyContent: 'center',
  },
  card: {
    position:        'absolute',
    width:           CARD_W,
    minHeight:       200,
    backgroundColor: '#2C2C2C',
    borderRadius:    24,
    padding:         24,
    borderWidth:     1,
    borderColor:     'rgba(122,203,255,0.1)',
    shadowColor:     '#000',
    shadowOffset:    { width: 0, height: 8 },
    shadowOpacity:   0.4,
    shadowRadius:    16,
    elevation:       8,
    gap:             12,
  },
  // ── Overlay ──
  swipeOverlay: {
    position:       'absolute',
    top:            0, left: 0, right: 0, bottom: 0,
    borderRadius:   24,
    alignItems:     'center',
    justifyContent: 'center',
    gap:            8,
    zIndex:         20,
  },
  completeOverlay: { backgroundColor: 'rgba(113,142,108,0.85)' },
  deleteOverlay:   { backgroundColor: 'rgba(255,95,108,0.85)'  },
  overlayText: {
    color:      '#fff',
    fontSize:   24,
    fontWeight: '800',
  },
  // ── Card content ──
  categoryTag: {
    flexDirection:  'row',
    alignItems:     'center',
    alignSelf:      'flex-end',
    gap:            5,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius:   20,
    borderWidth:    1,
  },
  categoryText: {
    fontSize:   11,
    fontWeight: '600',
  },
  taskText: {
    color:      '#E9F5FD',
    fontSize:   20,
    fontWeight: '600',
    lineHeight: 30,
    textAlign:  'right',
  },
  dueRow: {
    flexDirection: 'row-reverse',
    alignItems:    'center',
    gap:           5,
  },
  dueText: {
    color:    'rgba(233,245,253,0.5)',
    fontSize: 12,
  },
  actionRow: {
    flexDirection:   'row',
    justifyContent:  'space-between',
    marginTop:       4,
  },
  actionBtn: {
    flexDirection:   'row',
    alignItems:      'center',
    gap:             6,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius:    12,
  },
  actionLabel: {
    fontSize:   13,
    fontWeight: '600',
  },
  // ── Hint ──
  hint: {
    position: 'absolute',
    bottom:   -36,
  },
  hintText: {
    color:    'rgba(233,245,253,0.3)',
    fontSize: 12,
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  // ── Empty ──
  empty: {
    flex:           1,
    alignItems:     'center',
    justifyContent: 'center',
    gap:            10,
    paddingBottom:  60,
  },
  emptyEmoji:    { fontSize: 48 },
  emptyTitle:    { color: '#E9F5FD', fontSize: 20, fontWeight: '700' },
  emptySubtitle: { color: 'rgba(233,245,253,0.4)', fontSize: 14 },
});
