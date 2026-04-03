// src/components/TopBar.js
// ─────────────────────────────────────────────────────────────
// Top bar: "تذكيري" right-aligned, Settings icon left-aligned
// ─────────────────────────────────────────────────────────────

import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import { Settings2 } from 'lucide-react-native';

export default function TopBar({ onSettingsPress, notifCount = 0 }) {
  return (
    <View style={styles.bar}>
      {/* Left side — settings icon */}
      <TouchableOpacity
        onPress={onSettingsPress}
        style={styles.iconBtn}
        accessibilityLabel="الإعدادات"
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Settings2 size={22} color="#E9F5FD" strokeWidth={1.8} />
        {notifCount > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{notifCount}</Text>
          </View>
        )}
      </TouchableOpacity>

      {/* Center — subtle divider */}
      <View style={styles.flex} />

      {/* Right side — app title (RTL) */}
      <Text style={styles.title}>تذكيري</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection:   'row-reverse',   // RTL: title on right
    alignItems:      'center',
    justifyContent:  'space-between',
    paddingHorizontal: 20,
    paddingTop:      Platform.OS === 'ios' ? 0 : 8,
    paddingBottom:   12,
    backgroundColor: '#222222',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(122,203,255,0.12)',
  },
  title: {
    fontSize:   26,
    fontWeight: '800',
    color:      '#E9F5FD',
    letterSpacing: 0.5,
    textAlign:  'right',
    // Arabic characters render beautifully at heavier weights
  },
  iconBtn: {
    position: 'relative',
    padding:  4,
  },
  badge: {
    position:        'absolute',
    top:             -4,
    right:           -4,
    minWidth:        16,
    height:          16,
    borderRadius:    8,
    backgroundColor: '#FF5F6C',
    alignItems:      'center',
    justifyContent:  'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    color:      '#fff',
    fontSize:   9,
    fontWeight: '700',
  },
  flex: { flex: 1 },
});
