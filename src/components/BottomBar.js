// src/components/BottomBar.js
// ─────────────────────────────────────────────────────────────
// 4-section bottom tab bar: Every · Fire Zone · Ideas · Notes
// ─────────────────────────────────────────────────────────────

import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import {
  RefreshCw,
  Flame,
  Lightbulb,
  StickyNote,
} from 'lucide-react-native';
import { CATEGORIES } from '../utils/storage';

const TABS = [
  {
    key:   CATEGORIES.EVERY,
    label: 'كل شيء',
    Icon:  RefreshCw,
    color: '#7ACBFF',
  },
  {
    key:   CATEGORIES.FIRE_ZONE,
    label: 'منطقة النار',
    Icon:  Flame,
    color: '#FF5F6C',
  },
  {
    key:   CATEGORIES.IDEAS,
    label: 'أفكار',
    Icon:  Lightbulb,
    color: '#F8E099',
  },
  {
    key:   CATEGORIES.NOTES,
    label: 'ملاحظات',
    Icon:  StickyNote,
    color: '#718E6C',
  },
];

export default function BottomBar({ activeTab, onTabPress, counts = {} }) {
  return (
    <View style={styles.bar}>
      {TABS.map(({ key, label, Icon, color }) => {
        const isActive = activeTab === key;
        const count    = counts[key] ?? 0;

        return (
          <TouchableOpacity
            key={key}
            style={styles.tab}
            onPress={() => onTabPress(key)}
            accessibilityRole="tab"
            accessibilityLabel={label}
            accessibilityState={{ selected: isActive }}
          >
            {/* Active indicator pill */}
            {isActive && (
              <View style={[styles.activePill, { backgroundColor: color }]} />
            )}

            <View style={styles.iconWrap}>
              <Icon
                size={22}
                color={isActive ? color : 'rgba(233,245,253,0.4)'}
                strokeWidth={isActive ? 2.2 : 1.6}
              />
              {count > 0 && (
                <View style={[styles.badge, { backgroundColor: color }]}>
                  <Text style={styles.badgeText}>{count > 99 ? '99+' : count}</Text>
                </View>
              )}
            </View>

            <Text
              style={[
                styles.label,
                isActive
                  ? { color, fontWeight: '700' }
                  : { color: 'rgba(233,245,253,0.45)', fontWeight: '400' },
              ]}
              numberOfLines={1}
            >
              {label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection:   'row',
    backgroundColor: '#1A1A1A',
    borderTopWidth:   1,
    borderTopColor:  'rgba(122,203,255,0.1)',
    paddingBottom:   Platform.OS === 'ios' ? 24 : 10,
    paddingTop:      10,
    paddingHorizontal: 8,
  },
  tab: {
    flex:           1,
    alignItems:     'center',
    justifyContent: 'center',
    paddingTop:     6,
    gap:            4,
  },
  activePill: {
    position:     'absolute',
    top:          -10,
    width:        28,
    height:       3,
    borderRadius: 2,
  },
  iconWrap: {
    position: 'relative',
  },
  badge: {
    position:        'absolute',
    top:             -5,
    right:           -8,
    minWidth:        16,
    height:          16,
    borderRadius:    8,
    alignItems:      'center',
    justifyContent:  'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    color:      '#fff',
    fontSize:   9,
    fontWeight: '700',
  },
  label: {
    fontSize:  10,
    textAlign: 'center',
  },
});
