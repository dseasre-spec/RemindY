// src/screens/SettingsScreen.js
// ─────────────────────────────────────────────────────────────
// Settings: OTA check · Notifications toggle · Storage reset
// ─────────────────────────────────────────────────────────────

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Switch,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  RefreshCw,
  Bell,
  BellOff,
  Trash2,
  ChevronLeft,
  Info,
  Shield,
  Download,
} from 'lucide-react-native';

import { manualCheckForUpdates, getUpdateInfo } from '../utils/updates';
import {
  loadSettings,
  saveSettings,
  clearAllData,
  getCachedPushToken,
} from '../utils/storage';

export default function SettingsScreen({ navigation }) {
  const [settings,  setSettings]  = useState(null);
  const [checking,  setChecking]  = useState(false);
  const [pushToken, setPushToken] = useState(null);
  const updateInfo                = getUpdateInfo();

  useEffect(() => {
    (async () => {
      const s = await loadSettings();
      setSettings(s);
      const token = await getCachedPushToken();
      setPushToken(token);
    })();
  }, []);

  const updateSetting = async (key, value) => {
    const updated = { ...settings, [key]: value };
    setSettings(updated);
    await saveSettings(updated);
  };

  const handleClearData = () => {
    Alert.alert(
      '⚠️ تحذير',
      'سيتم حذف جميع المهام والإعدادات. هذا الإجراء لا يمكن التراجع عنه.',
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'حذف كل شيء',
          style: 'destructive',
          onPress: async () => {
            await clearAllData();
            Alert.alert('✅ تم', 'تم مسح جميع البيانات.');
          },
        },
      ]
    );
  };

  if (!settings) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color="#7ACBFF" size="large" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ChevronLeft size={22} color="#7ACBFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>الإعدادات</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        {/* ── OTA Updates ──────────────────────────────── */}
        <SectionHeader icon={<Download size={14} color="#7ACBFF" />} title="التحديثات" />

        <SettingCard>
          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>التحقق من التحديثات</Text>
              <Text style={styles.rowSubtitle}>البحث عن إصدار أحدث من تذكيري</Text>
            </View>
            <TouchableOpacity
              style={[styles.updateBtn, checking && styles.updateBtnDisabled]}
              onPress={() => manualCheckForUpdates(setChecking)}
              disabled={checking}
            >
              {checking
                ? <ActivityIndicator size="small" color="#222222" />
                : <RefreshCw size={16} color="#222222" strokeWidth={2.2} />
              }
              <Text style={styles.updateBtnText}>
                {checking ? 'جاري…' : 'تحقق'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Build info */}
          <View style={styles.buildInfo}>
            <InfoRow label="معرف التحديث" value={updateInfo.updateId} />
            <InfoRow label="قناة الإصدار"  value={updateInfo.channel} />
            <InfoRow label="إصدار وقت التشغيل" value={updateInfo.runtimeVersion} />
            <InfoRow
              label="النوع"
              value={updateInfo.isEmbedded ? 'مدمج' : 'OTA'}
            />
          </View>
        </SettingCard>

        {/* ── Notifications ────────────────────────────── */}
        <SectionHeader icon={<Bell size={14} color="#F8E099" />} title="الإشعارات" />

        <SettingCard>
          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>تفعيل الإشعارات</Text>
              <Text style={styles.rowSubtitle}>تلقي تذكيرات ونبيهات للمهام</Text>
            </View>
            <Switch
              value={settings.notificationsEnabled}
              onValueChange={v => updateSetting('notificationsEnabled', v)}
              trackColor={{ false: '#333', true: '#7ACBFF44' }}
              thumbColor={settings.notificationsEnabled ? '#7ACBFF' : '#555'}
              ios_backgroundColor="#333"
            />
          </View>
        </SettingCard>

        {pushToken && (
          <SettingCard>
            <View style={styles.tokenSection}>
              <View style={styles.row}>
                <Shield size={14} color="#718E6C" />
                <Text style={[styles.rowTitle, { marginRight: 8 }]}>رمز الإشعار (Push Token)</Text>
              </View>
              <Text style={styles.tokenText} selectable numberOfLines={3}>
                {pushToken}
              </Text>
              <Text style={styles.tokenHint}>
                احتفظ بهذا الرمز لإرسال إشعارات من الخادم.
              </Text>
            </View>
          </SettingCard>
        )}

        {/* ── UX ───────────────────────────────────────── */}
        <SectionHeader icon={<Info size={14} color="#718E6C" />} title="التجربة" />

        <SettingCard>
          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>الاهتزاز اللمسي</Text>
              <Text style={styles.rowSubtitle}>ردود فعل عند التفاعل مع البطاقات</Text>
            </View>
            <Switch
              value={settings.haptics}
              onValueChange={v => updateSetting('haptics', v)}
              trackColor={{ false: '#333', true: '#718E6C44' }}
              thumbColor={settings.haptics ? '#718E6C' : '#555'}
              ios_backgroundColor="#333"
            />
          </View>
        </SettingCard>

        {/* ── Danger Zone ──────────────────────────────── */}
        <SectionHeader icon={<Trash2 size={14} color="#FF5F6C" />} title="منطقة الخطر" />

        <SettingCard>
          <TouchableOpacity style={styles.dangerBtn} onPress={handleClearData}>
            <Trash2 size={16} color="#FF5F6C" />
            <Text style={styles.dangerText}>حذف جميع البيانات</Text>
          </TouchableOpacity>
        </SettingCard>

        {/* ── App version footer ───────────────────────── */}
        <Text style={styles.versionText}>تذكيري · v1.0.0</Text>

      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Small helper components ──────────────────────────────────
function SectionHeader({ icon, title }) {
  return (
    <View style={styles.sectionHeader}>
      {icon}
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
  );
}

function SettingCard({ children }) {
  return <View style={styles.card}>{children}</View>;
}

function InfoRow({ label, value }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue} numberOfLines={1}>{value}</Text>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────
const styles = StyleSheet.create({
  safe: {
    flex:            1,
    backgroundColor: '#222222',
  },
  loading: {
    flex:            1,
    backgroundColor: '#222222',
    alignItems:      'center',
    justifyContent:  'center',
  },
  header: {
    flexDirection:   'row',
    alignItems:      'center',
    justifyContent:  'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(122,203,255,0.12)',
  },
  backBtn: {
    padding: 6,
  },
  headerTitle: {
    color:      '#E9F5FD',
    fontSize:   18,
    fontWeight: '700',
  },
  content: {
    padding:    16,
    paddingBottom: 40,
    gap:        8,
  },
  // Section
  sectionHeader: {
    flexDirection:  'row',
    alignItems:     'center',
    gap:            8,
    marginTop:      16,
    marginBottom:   4,
    paddingHorizontal: 4,
  },
  sectionTitle: {
    color:      'rgba(233,245,253,0.5)',
    fontSize:   12,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  // Card
  card: {
    backgroundColor: '#2C2C2C',
    borderRadius:    16,
    padding:         16,
    borderWidth:     1,
    borderColor:     'rgba(122,203,255,0.08)',
    gap:             12,
  },
  // Row
  row: {
    flexDirection:   'row',
    alignItems:      'center',
    justifyContent:  'space-between',
    gap:             12,
  },
  rowText: { flex: 1 },
  rowTitle: {
    color:      '#E9F5FD',
    fontSize:   15,
    fontWeight: '600',
    textAlign:  'right',
  },
  rowSubtitle: {
    color:    'rgba(233,245,253,0.45)',
    fontSize: 12,
    marginTop: 2,
    textAlign: 'right',
  },
  // Update button
  updateBtn: {
    flexDirection:   'row',
    alignItems:      'center',
    gap:             6,
    backgroundColor: '#7ACBFF',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius:    10,
  },
  updateBtnDisabled: { opacity: 0.6 },
  updateBtnText: {
    color:      '#222222',
    fontWeight: '700',
    fontSize:   13,
  },
  // Build info
  buildInfo: {
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius:    10,
    padding:         12,
    gap:             6,
  },
  infoRow: {
    flexDirection:   'row',
    justifyContent:  'space-between',
    alignItems:      'center',
  },
  infoLabel: {
    color:    'rgba(233,245,253,0.4)',
    fontSize: 11,
  },
  infoValue: {
    color:     'rgba(233,245,253,0.7)',
    fontSize:  11,
    fontWeight: '500',
    maxWidth:  180,
    textAlign: 'right',
  },
  // Token
  tokenSection: { gap: 8 },
  tokenText: {
    color:           '#7ACBFF',
    fontSize:        11,
    backgroundColor: 'rgba(0,0,0,0.3)',
    padding:         10,
    borderRadius:    8,
    fontFamily:      Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  tokenHint: {
    color:    'rgba(233,245,253,0.35)',
    fontSize: 11,
    textAlign: 'right',
  },
  // Danger
  dangerBtn: {
    flexDirection:   'row',
    alignItems:      'center',
    justifyContent:  'center',
    gap:             8,
    paddingVertical: 12,
    borderRadius:    10,
    borderWidth:     1,
    borderColor:     'rgba(255,95,108,0.3)',
    backgroundColor: 'rgba(255,95,108,0.08)',
  },
  dangerText: {
    color:      '#FF5F6C',
    fontWeight: '600',
    fontSize:   14,
  },
  versionText: {
    color:     'rgba(233,245,253,0.2)',
    fontSize:  12,
    textAlign: 'center',
    marginTop: 20,
  },
});
