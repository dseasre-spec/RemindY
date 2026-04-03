// src/components/QuickEntry.js
// ─────────────────────────────────────────────────────────────
// Floating quick-entry bar — saves directly to "Every" category
// ─────────────────────────────────────────────────────────────

import React, { useState, useRef } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Keyboard,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { PlusCircle, SendHorizonal } from 'lucide-react-native';

export default function QuickEntry({ onSave, placeholder = 'أضف تذكيراً سريعاً…' }) {
  const [text, setText]     = useState('');
  const [focused, setFocus] = useState(false);
  const scaleAnim           = useRef(new Animated.Value(1)).current;
  const inputRef            = useRef(null);

  const handleFocus = () => {
    setFocus(true);
    Animated.spring(scaleAnim, {
      toValue:       1.02,
      useNativeDriver: true,
      tension:       200,
      friction:      10,
    }).start();
  };

  const handleBlur = () => {
    setFocus(false);
    Animated.spring(scaleAnim, {
      toValue:       1,
      useNativeDriver: true,
      tension:       200,
      friction:      10,
    }).start();
  };

  const handleSave = () => {
    const trimmed = text.trim();
    if (!trimmed) return;

    onSave(trimmed);
    setText('');
    Keyboard.dismiss();
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <Animated.View
        style={[
          styles.container,
          { transform: [{ scale: scaleAnim }] },
          focused && styles.containerFocused,
        ]}
      >
        {/* Floating icon (left side) */}
        <View style={styles.iconWrap}>
          <PlusCircle
            size={22}
            color={focused ? '#7ACBFF' : 'rgba(233,245,253,0.35)'}
            strokeWidth={1.8}
          />
        </View>

        {/* RTL text input */}
        <TextInput
          ref={inputRef}
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor="rgba(233,245,253,0.3)"
          value={text}
          onChangeText={setText}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onSubmitEditing={handleSave}
          returnKeyType="send"
          textAlign="right"
          textAlignVertical="center"
          multiline={false}
          maxLength={280}
        />

        {/* Send button */}
        {text.length > 0 && (
          <TouchableOpacity
            onPress={handleSave}
            style={styles.sendBtn}
            accessibilityLabel="حفظ المهمة"
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <SendHorizonal size={18} color="#222222" strokeWidth={2.2} />
          </TouchableOpacity>
        )}
      </Animated.View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection:   'row-reverse',   // RTL layout
    alignItems:      'center',
    marginHorizontal: 16,
    marginBottom:    12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#2C2C2C',
    borderRadius:    20,
    borderWidth:     1.5,
    borderColor:     'rgba(122,203,255,0.15)',
    shadowColor:     '#000',
    shadowOffset:    { width: 0, height: 4 },
    shadowOpacity:   0.3,
    shadowRadius:    8,
    elevation:       4,
    gap:             10,
  },
  containerFocused: {
    borderColor:     'rgba(122,203,255,0.55)',
    backgroundColor: '#2E2E2E',
    shadowOpacity:   0.5,
    shadowRadius:    12,
    elevation:       8,
  },
  iconWrap: {
    width:          28,
    alignItems:     'center',
    justifyContent: 'center',
  },
  input: {
    flex:       1,
    fontSize:   16,
    color:      '#E9F5FD',
    paddingVertical: 4,
    fontWeight: '500',
  },
  sendBtn: {
    width:           34,
    height:          34,
    borderRadius:    17,
    backgroundColor: '#7ACBFF',
    alignItems:      'center',
    justifyContent:  'center',
  },
});
