# REVOXEL NEON — iOS & Android: код + запуск

**App ID:** `com.revoxel.neon`  
**App name:** REVOXEL NEON  
**Stack:** Vite/React web game → **Capacitor 8** shell → App Store / Google Play  
**Web assets dir:** `native-www/` (собирается из production build)  
**shipTier:** `soft_launch_candidate` (не scale paid UA без device mon proof)

---

## 0. Что уже есть в репозитории (код)

| Путь | Назначение |
|------|------------|
| `capacitor.config.ts` | appId, splash, status bar, iOS/Android options |
| `src/lib/native/capacitor.ts` | bootstrap, haptics, background audio mute |
| `src/lib/native/admob.ts` | rewarded ads |
| `src/lib/native/iap.ts` | StoreKit / Play Billing bridge |
| `src/lib/native/bootstrap.ts` | startNativeServices() |
| `src/lib/native/push.ts` | re-engagement push stubs |
| `src/lib/monetization/*` | ads/IAP catalog + SKUs |
| `scripts/prepare-native.mjs` | web build → `native-www` |
| `scripts/setup-native-platforms.mjs` | add/sync platforms |
| `native-templates/ios/*` | Info.plist snippet (AdMob, portrait, ATT) |
| `native-templates/android/*` | Manifest + signing notes |

Игра — **одна кодовая база** (TypeScript/React). iOS и Android — **нативные оболочки** Capacitor с одним WebView.

---

## 1. Требования к машинам

### Общее (web build)
- Node.js **20+** (рекомендуется 22)
- `npm ci` / `npm install`

### Android
- Android Studio **Hedgehog+** (или новее)
- Android SDK 35, build-tools
- JDK 17
- Устройство/эмулятор API 24+
- Google Play Console developer account

### iOS (только macOS)
- macOS + **Xcode 15+**
- CocoaPods (`sudo gem install cocoapods` или brew)
- Apple Developer Program
- Симулятор iPhone или device

---

## 2. Переменные окружения

```bash
cp .env.example .env.production
# или .env.local для dev
```

| Переменная | Зачем |
|------------|--------|
| `VITE_FIREBASE_*` | Analytics KPI |
| `VITE_ADMOB_APP_ID` | AdMob application id |
| `VITE_ADMOB_REWARDED_UNIT` | Rewarded unit id |
| `VITE_IAP_SANDBOX` | `1` = debug grants on web; **`0`** for store builds |

Для **store builds** задайте production keys **до** `npm run build:native`.

---

## 3. Сборка web → native assets (оба стора)

```bash
cd /path/to/revoxel-neon

# зависимости
npm ci

# production web + native-www + cap sync (если platforms уже добавлены)
npm run build:native

# ИЛИ по шагам:
npm run build
node scripts/prepare-native.mjs
npx cap sync
```

Проверка: файл `native-www/index.html` и `native-www/native-build.json` существуют.

---

## 4. Android — пошагово

### 4.1 Один раз на машине

```bash
# добавить platform (если нет папки android/)
npx cap add android
# или всё сразу:
node scripts/setup-native-platforms.mjs --android-only

npx cap sync
npx cap open android
```

### 4.2 Manifest / AdMob

Откройте `android/app/src/main/AndroidManifest.xml`.

1. В `<application>` добавьте meta-data из  
   `native-templates/android/AndroidManifest.snippet.xml`
2. На `MainActivity` выставьте **`android:screenOrientation="portrait"`**
3. Permissions: `INTERNET`, `ACCESS_NETWORK_STATE`, при необходимости `AD_ID`

### 4.3 Запуск debug

В Android Studio: **Run ▶** на эмулятор/телефон.

Или CLI:

```bash
cd android
./gradlew installDebug
```

### 4.4 Release AAB (Play Store)

См. `native-templates/android/build.gradle.notes.md`.

```bash
cd android
./gradlew bundleRelease
# output: app/build/outputs/bundle/release/app-release.aab
```

Загрузите AAB в Play Console → Internal testing → production.

### 4.5 IAP (Play Console)

Создайте products (см. catalog в `src/lib/monetization/iap.ts`):

| storeSkuAndroid | Type |
|-----------------|------|
| gems_s / gems_m / gems_l | consumable |
| remove_ads, bp_premium, starter_pack | managed |
| skin_apex_m / f / duo | managed |

License testers → test purchases before production.

---

## 5. iOS — пошагово (Mac)

### 5.1 Один раз

```bash
npx cap add ios
# или
node scripts/setup-native-platforms.mjs --ios-only

cd ios/App && pod install && cd ../..
npx cap sync
npx cap open ios
```

### 5.2 Info.plist

Смержите ключи из `native-templates/ios/Info.plist.snippet.xml`:

- `GADApplicationIdentifier` (AdMob)
- `NSUserTrackingUsageDescription` (ATT)
- Portrait orientations
- SKAdNetwork items (полный список из Google AdMob docs)

### 5.3 Signing

Xcode → Signing & Capabilities:

- Team + Bundle ID `com.revoxel.neon`
- Capability: **In-App Purchase**
- Capability: **Push Notifications** (если включаете push)

### 5.4 Run

Simulator: **Product → Run**  
Device: trust computer + development profile.

### 5.5 Archive → App Store Connect

1. Product → Archive  
2. Distribute App → App Store Connect  
3. TestFlight → External/Internal testing  
4. Submit for review

### 5.6 IAP (App Store Connect)

| storeSkuIos | Type |
|-------------|------|
| com.revoxel.neon.gems_s / _m / _l | Consumable |
| com.revoxel.neon.remove_ads | Non-Consumable |
| com.revoxel.neon.bp_premium | Non-Consumable |
| com.revoxel.neon.starter_pack | Non-Consumable |
| com.revoxel.neon.skin_apex_* | Non-Consumable |

Sandbox Apple ID для тестов.

---

## 6. NPM scripts (шпаргалка)

| Script | Action |
|--------|--------|
| `npm run dev` | Web preview :8080 |
| `npm run build` | Production web |
| `npm run build:native` | build + prepare-native + cap sync |
| `npm run cap:sync` | prepare-native + sync |
| `npm run cap:ios` | open Xcode |
| `npm run cap:android` | open Android Studio |
| `npm run check:release` | fail if env keys missing |
| `node scripts/setup-native-platforms.mjs` | add platforms + sync |

---

## 7. Поток данных (важно для разработчика)

```
[React game TS]
      │
      ▼
 startNativeServices()  →  AdMob + IAP init (native only)
      │
      ▼
 showRewardedAd() / purchaseProduct()
      │
      ├── web: sandbox / mock
      └── native: Capacitor plugins → StoreKit / Play Billing / AdMob SDK
```

**Не** публикуйте store build с `VITE_IAP_SANDBOX=1`.

---

## 8. QA checklist перед TestFlight / Internal track

- [ ] Portrait only, notch safe-area (home indicator)
- [ ] Audio mutes on home button / app switch
- [ ] Android back: leaves game / exits cleanly
- [ ] Privacy consent → ads only after accept
- [ ] Rewarded revive works once per death path
- [ ] IAP sandbox purchase + restore
- [ ] Firebase events: session_start, stage_clear, boss_kill
- [ ] No crash on cold start offline (ads fail soft)
- [ ] 60s combat no freeze on mid device

---

## 9. Что **не** генерируется в Linux CI

Папки `ios/` и `android/` **создаются на машине разработчика** (`cap add`).  
В cloud/Linux sandbox часто нет Xcode — iOS project нужно собрать на Mac.

---

## 10. Передача команде (handoff zip)

Минимум в архиве:

- `src/` (игра)
- `capacitor.config.ts`
- `scripts/prepare-native.mjs`, `setup-native-platforms.mjs`
- `native-templates/`
- `docs/IOS_ANDROID_LAUNCH.md`, `docs/CAPACITOR.md`, `docs/NATIVE_MON_CHECKLIST.md`
- `package.json`, `package-lock.json`
- `.env.example`

Команда:

```bash
npm ci
npm run build:native
node scripts/setup-native-platforms.mjs
```

---

## 11. English quick start

```bash
npm ci
cp .env.example .env.production   # fill Firebase + AdMob
npm run build:native
npx cap add android               # any OS with Android Studio
npx cap add ios                   # macOS only
npx cap sync
npx cap open android              # or: npx cap open ios
```

Merge snippets from `native-templates/`, set signing, create store products matching `IAP_CATALOG`, then ship Internal Testing / TestFlight.

---

*REVOXEL NEON v2.9 · Capacitor 8 · com.revoxel.neon*
