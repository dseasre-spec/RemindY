# تذكيري — RemindY

> A category-based reminder app built with **React Native Expo** (Managed Workflow).  
> Features OTA updates, push notifications, and an Arabic-first UI.

---

## 📂 Project Structure

```
RemindY/
├── App.js                       ← Root: navigation + OTA boot + push setup
├── app.json                     ← Expo config (updates, notifications, channels)
├── babel.config.js              ← NativeWind + Reanimated plugin
├── tailwind.config.js           ← Custom color palette
├── package.json
└── src/
    ├── utils/
    │   ├── updates.js           ← expo-updates helpers (auto + manual OTA)
    │   ├── notifications.js     ← Push token, schedule, listeners
    │   └── storage.js           ← AsyncStorage CRUD for tasks + settings
    ├── screens/
    │   ├── HomeScreen.js        ← Main view: deck + quick entry
    │   └── SettingsScreen.js    ← OTA check, notification toggle, danger zone
    └── components/
        ├── TopBar.js            ← "تذكيري" (RTL) + settings icon
        ├── BottomBar.js         ← 4-tab bar (Every · Fire Zone · Ideas · Notes)
        ├── CardDeck.js          ← Swipeable stacked cards (Reanimated 3)
        └── QuickEntry.js        ← Floating quick-add input
```

---

## 🚀 Quick Start

### 1. Install dependencies

```bash
cd RemindY
npm install
```

### 2. Start Expo

```bash
npx expo start
```

Scan with **Expo Go** (Android / iOS) or press `a` / `i` for simulators.

---

## ⚡ OTA Updates Setup

1. **Create an EAS account** at [expo.dev](https://expo.dev) and create a new project.
2. Replace `"YOUR_PROJECT_ID"` in `app.json` with your real EAS project ID.
3. Install EAS CLI: `npm install -g eas-cli`
4. Run `eas update:configure` to link the project.
5. Publish an update: `eas update --branch production --message "First OTA"`

> The app checks for updates **on every startup** (silent, non-blocking).  
> Users can also trigger a manual check from **Settings → التحقق من التحديثات**.

---

## 🔔 Push Notifications Setup

### Getting the Expo Push Token

On first launch on a **physical device**, the token is:
- Logged to the console as `📲 EXPO PUSH TOKEN: ExponentPushToken[...]`
- Stored in AsyncStorage (visible in Settings under the bell section)

### Sending a push message (server-side)

```bash
curl -H "Content-Type: application/json" -X POST "https://exp.host/--/api/v2/push/send" \
  -d '{
    "to": "ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]",
    "sound": "default",
    "title": "تذكيري 🔔",
    "body": "لديك مهمة جديدة في المنطقة الحرجة!"
  }'
```

### Android Notification Channels

| Channel ID           | Purpose            | Importance |
|----------------------|--------------------|------------|
| `remindy-default`    | Regular reminders  | MAX        |
| `remindy-firezone`   | 🔥 Fire Zone alerts | MAX        |

---

## 🎨 Color Palette

| Variable  | Hex       | Usage                  |
|-----------|-----------|------------------------|
| `base`    | `#222222` | Background             |
| `sky`     | `#E9F5FD` | Primary text           |
| `blue`    | `#7ACBFF` | Accent / Every tab     |
| `sage`    | `#718E6C` | Success / Notes tab    |
| `yellow`  | `#F8E099` | Ideas tab              |
| `coral`   | `#FF5F6C` | Fire Zone / delete     |

---

## 📱 Card Swipe Gestures

| Gesture       | Action   |
|---------------|----------|
| Swipe → right | ✅ Mark complete |
| Swipe → left  | 🗑 Delete task   |
| Tap "تم"      | ✅ Mark complete |
| Tap "حذف"     | 🗑 Delete task   |

---

## 🏗 Building for Production (EAS Build)

```bash
# Install EAS CLI
npm install -g eas-cli
eas login

# Configure the project (one-time)
eas build:configure

# Build for both platforms
eas build --platform all

# Submit to stores
eas submit --platform ios
eas submit --platform android
```

---

## 📝 Adding a Task Programmatically

```js
import { addTask, CATEGORIES } from './src/utils/storage';

await addTask({
  text:     'مراجعة التقرير الشهري',
  category: CATEGORIES.FIRE_ZONE,  // 'every' | 'fireZone' | 'ideas' | 'notes'
  priority: 'high',
  dueAt:    new Date(Date.now() + 3600_000).toISOString(),  // 1 hr from now
});
```

---

## 📌 Notes

- `google-services.json` (Android) is required for FCM. Download it from [Firebase Console](https://console.firebase.google.com) and place it in the project root.
- For iOS, **APNs** is configured automatically by Expo during EAS Build.
- The project uses **NativeWind v2** (Tailwind for RN). For v4, update `babel.config.js` accordingly.
