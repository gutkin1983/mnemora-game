# REVOXEL NEON — Handoff для разработчиков (iOS + Android)

**Версия продукта:** 2.9.x · Path B / hybridcasual auto-shooter  
**Bundle / Application ID:** `com.revoxel.neon`  
**Название:** REVOXEL NEON  
**Стек:** TypeScript + React (Vite) → **Capacitor 8** → App Store / Google Play  
**Статус:** `soft_launch_candidate` (не scale paid UA без device mon + cohort proof)

Этот документ — **единственный** файл, который можно переслать команде: архитектура, код, env, сборка iOS/Android, IAP/AdMob, QA.

---

## 1. Что это за проект

- **Жанр:** one-thumb auto-shooter (Archero-класс): движение, автострельба, draft power cores, stage rooms, boss every 5, hangar meta, shop skins/weapons, daily streak, KPI hooks.
- **Одна кодовая база** web-игры; **iOS и Android — нативные оболочки** Capacitor (WebView + плагины).
- Web preview для дизайна/QA: `npm run dev` → `0.0.0.0:8080`.
- Store: production web build копируется в `native-www/` и синкается в Xcode / Android Studio.

### Не ждать от этого handoff
- Готовых подписанных `.ipa` / `.aab` в репозитории (собираются на машинах с Xcode / Android Studio).
- Production Firebase/AdMob keys (подставляете свои).
- Папок `ios/` и `android/` в cloud-сборке — они создаются командой `npx cap add …` у разработчика.

---

## 2. Карта кода (что трогать)

```
capacitor.config.ts              # appId, splash, status bar, iOS/Android options
package.json                     # scripts: build:native, cap:ios, cap:android, native:setup

src/game/                        # вся игровая логика, UI, render, meta
src/lib/native/
  capacitor.ts                   # bootstrap, haptics, mute music in background
  admob.ts                       # rewarded ads
  iap.ts                         # StoreKit / Play Billing bridge
  bootstrap.ts                   # startNativeServices()
  push.ts                        # re-engagement push stubs
  index.ts
src/lib/monetization/
  ads.ts                         # showRewardedAd → native first
  iap.ts                         # IAP_CATALOG + storeSkuIos / storeSkuAndroid
  nativeBridge.ts
src/lib/analytics/               # Firebase + KPI dashboard

scripts/prepare-native.mjs       # vite/nitro static → native-www
scripts/setup-native-platforms.mjs

native-templates/
  ios/Info.plist.snippet.xml     # AdMob, ATT, portrait — вмержить в Info.plist
  android/AndroidManifest.snippet.xml
  android/build.gradle.notes.md  # signing AAB

docs/ (доп. материалы, если нужны):
  CAPACITOR.md, NATIVE_MON_CHECKLIST.md, FIREBASE_ANALYTICS.md,
  MONETIZATION_MODEL.md, ASO_PACK.md
```

**Поток runtime:**

```
Game start → startNativeServices()
  → bootstrapCapacitor (StatusBar, Splash, App lifecycle)
  → initNativeAdMob / initNativeIap (только на device)
  → showRewardedAd / purchaseProduct
       web: sandbox/mock
       native: Capacitor plugins → AdMob / StoreKit / Play Billing
```

---

## 3. Требования к машинам

| | Android | iOS |
|--|---------|-----|
| OS | Windows / macOS / Linux | **только macOS** |
| IDE | Android Studio (Hedgehog+) | Xcode 15+ |
| SDK | Android SDK 35, JDK 17 | Xcode + CocoaPods |
| Device | API 24+ / emulator | Simulator or device |
| Account | Google Play Console | Apple Developer Program |

**Общее:** Node.js **20+** (лучше 22), `npm ci`.

---

## 4. Переменные окружения

```bash
cp .env.example .env.production
```

| Переменная | Назначение |
|------------|------------|
| `VITE_FIREBASE_API_KEY` | Firebase |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase |
| `VITE_FIREBASE_PROJECT_ID` | Firebase |
| `VITE_FIREBASE_APP_ID` | Firebase |
| `VITE_FIREBASE_MEASUREMENT_ID` | Analytics (GA4) |
| `VITE_FIREBASE_STORAGE_BUCKET` | optional |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | optional |
| `VITE_ADMOB_APP_ID` | `ca-app-pub-…~…` |
| `VITE_ADMOB_REWARDED_UNIT` | `ca-app-pub-…/…` |
| `VITE_IAP_SANDBOX` | `1` = debug grants на web; **`0` для store builds** |
| `VITE_ANALYTICS_DEBUG` | `0` в production |
| `VITE_FIREBASE_DEBUG` | `0` в production |

Keys задаются **до** `npm run build:native` (они вшиваются в web bundle).

---

## 5. Сборка web → native assets (обязательно для обоих сторов)

```bash
cd <repo-root>
npm ci

# заполнить .env.production
npm run build:native
# = vite build + scripts/prepare-native.mjs + npx cap sync

# альтернатива по шагам:
npm run build
node scripts/prepare-native.mjs
npx cap sync
```

**Проверка:** есть `native-www/index.html` и `native-www/native-build.json`.

**One-shot platforms (после web build):**

```bash
node scripts/setup-native-platforms.mjs              # android + ios (ios только на Mac)
node scripts/setup-native-platforms.mjs --android-only
node scripts/setup-native-platforms.mjs --ios-only
```

---

## 6. Android — инструкция

### 6.1 Добавить platform (один раз)

```bash
npx cap add android
npx cap sync
npx cap open android
# или: npm run cap:android
```

### 6.2 Manifest / AdMob / portrait

Файл: `android/app/src/main/AndroidManifest.xml`

1. Permissions: `INTERNET`, `ACCESS_NETWORK_STATE`, при необходимости `com.google.android.gms.permission.AD_ID`
2. Внутри `<application>`:

```xml
<meta-data
  android:name="com.google.android.gms.ads.APPLICATION_ID"
  android:value="ca-app-pub-XXXXXXXXXXXXXXXX~YYYYYYYYYY"/>
```

3. На `MainActivity`: `android:screenOrientation="portrait"`

Полный snippet: `native-templates/android/AndroidManifest.snippet.xml`

### 6.3 Debug run

Android Studio → Run, или:

```bash
cd android && ./gradlew installDebug
```

### 6.4 Release AAB (Google Play)

См. `native-templates/android/build.gradle.notes.md`.

```bash
# keystore один раз
keytool -genkey -v -keystore revoxel-upload.jks -keyalg RSA -keysize 2048 -validity 10000 -alias revoxel

cd android
./gradlew bundleRelease
# → android/app/build/outputs/bundle/release/app-release.aab
```

Загрузка: Play Console → Internal testing → (после QA) Production.

### 6.5 IAP product IDs (Play Console)

Источник правды: `src/lib/monetization/iap.ts` → поле **`storeSkuAndroid`**.

| SKU | Type | Notes |
|-----|------|--------|
| `gems_s` | consumable | Gem pack S |
| `gems_m` | consumable | Gem pack M |
| `gems_l` | consumable | Gem pack L |
| `remove_ads` | non-consumable | |
| `bp_premium` | non-consumable | Season pass |
| `starter_pack` | non-consumable | |
| `skin_apex_m` | non-consumable | |
| `skin_apex_f` | non-consumable | |
| `skin_apex_duo` | non-consumable | |

Добавить license testers; не публиковать с `VITE_IAP_SANDBOX=1`.

---

## 7. iOS — инструкция (macOS)

### 7.1 Добавить platform (один раз)

```bash
npx cap add ios
cd ios/App && pod install && cd ../..
npx cap sync
npx cap open ios
# или: npm run cap:ios
```

### 7.2 Info.plist

Смержить `native-templates/ios/Info.plist.snippet.xml`:

| Key | Зачем |
|-----|--------|
| `GADApplicationIdentifier` | AdMob App ID |
| `NSUserTrackingUsageDescription` | ATT (iOS 14.5+) |
| `UISupportedInterfaceOrientations` | **Portrait only** |
| `SKAdNetworkItems` | Ad attribution (расширить списком Google) |

### 7.3 Signing & Capabilities (Xcode)

- Team + Bundle ID **`com.revoxel.neon`**
- Capability: **In-App Purchase**
- Capability: **Push Notifications** (если включаете push)
- Run на Simulator / device

### 7.4 Archive → TestFlight / App Store

1. Product → Archive  
2. Distribute App → App Store Connect  
3. TestFlight → internal/external  
4. Submit for review  

### 7.5 IAP product IDs (App Store Connect)

Поле **`storeSkuIos`** в `IAP_CATALOG`:

| Product ID | Type |
|------------|------|
| `com.revoxel.neon.gems_s` | Consumable |
| `com.revoxel.neon.gems_m` | Consumable |
| `com.revoxel.neon.gems_l` | Consumable |
| `com.revoxel.neon.remove_ads` | Non-Consumable |
| `com.revoxel.neon.bp_premium` | Non-Consumable |
| `com.revoxel.neon.starter_pack` | Non-Consumable |
| `com.revoxel.neon.skin_apex_m` | Non-Consumable |
| `com.revoxel.neon.skin_apex_f` | Non-Consumable |
| `com.revoxel.neon.skin_apex_duo` | Non-Consumable |

Тест: Sandbox Apple ID.

---

## 8. NPM scripts (шпаргалка)

| Script | Action |
|--------|--------|
| `npm run dev` | Web game :8080 |
| `npm run build` | Production web |
| `npm run typecheck` | TypeScript |
| `npm run build:native` | build + prepare-native + cap sync |
| `npm run cap:sync` | prepare-native + sync |
| `npm run cap:ios` | open Xcode |
| `npm run cap:android` | open Android Studio |
| `npm run native:setup` | add platforms + sync |
| `npm run check:release` | fail if critical env missing |

---

## 9. QA checklist перед TestFlight / Internal track

- [ ] Cold start без crash (online + offline)
- [ ] Portrait only; safe-area / home indicator
- [ ] Audio **глушится** при уходе в background
- [ ] Android Back: выход/навигация без зависания
- [ ] Privacy consent → ads только после accept
- [ ] Rewarded revive (free once + ad path)
- [ ] Double coins / clear offer ad
- [ ] IAP sandbox purchase + restore
- [ ] Firebase: `session_start`, stage/boss events
- [ ] 60s combat без freeze на mid device
- [ ] `VITE_IAP_SANDBOX=0` в store build
- [ ] Privacy Policy / Terms URL в сторе

---

## 10. Монетизация (кратко)

| Placement | Тип |
|-----------|-----|
| Revive | rewarded (1 free / run + ad) |
| Clear double coins | rewarded |
| Remove ads | IAP non-consumable |
| Gem packs | IAP consumable |
| Skins / BP / starter | IAP |

Код: `src/lib/monetization/*` + native bridges.  
Не смешивать web sandbox grants с production store builds.

---

## 11. Analytics

Firebase Analytics (web SDK в бандле; на native — WebView).  
События: session, stage, boss TTK, draft, revive, IAP, daily streak, KPI funnel.  
Настройка: env `VITE_FIREBASE_*` + docs `FIREBASE_ANALYTICS.md` при необходимости.

---

## 12. Известные ограничения (честно)

1. **soft_launch_candidate** — не «chart-ready»; нужны device mon proof + 1k soft installs.  
2. Audio в основном procedural/synth — production music samples опционально усилить.  
3. Папки `ios/` / `android/` **не коммитятся из Linux CI** — генерируются локально.  
4. ATT / SKAdNetwork / full Google ads list — довести по актуальной документации AdMob.  
5. Push: stub + best-effort; полноценные remote push — отдельный sprint (FCM/APNs).

---

## 13. Рекомендуемый порядок работ команде (1–2 недели)

| День | Задача |
|------|--------|
| 1 | `npm ci`, env, `build:native`, cap add android/ios |
| 2 | Manifest/Info.plist, AdMob test units, portrait |
| 3 | Debug run iOS + Android, combat smoke |
| 4 | IAP products create + sandbox purchase |
| 5 | Firebase DebugView events |
| 6 | Signing, AAB + Archive |
| 7 | Internal Testing + TestFlight |
| 8+ | Soft-country open test, fix crash/mon |

---

## 14. Контакты / артефакты

| Артефакт | Путь |
|----------|------|
| Этот handoff | `docs/DEVELOPER_HANDOFF_iOS_Android.md` |
| Capacitor notes | `docs/CAPACITOR.md` |
| Mon checklist | `docs/NATIVE_MON_CHECKLIST.md` |
| ASO screenshots list | `docs/ASO_PACK.md` |
| Zip (если приложен) | `artifacts/REVOXEL-NEON-iOS-Android-handoff.tar.gz` |

**Минимум для zip-передачи:** `src/`, `public/`, `scripts/`, `native-templates/`, `capacitor.config.ts`, `package.json`, `package-lock.json`, `vite.config.ts`, `tsconfig.json`, `.env.example`, этот документ.

---

## 15. Quick start (English)

```bash
npm ci
cp .env.example .env.production   # fill Firebase + AdMob; VITE_IAP_SANDBOX=0 for store
npm run build:native
npx cap add android               # any OS with Android Studio
npx cap add ios                   # macOS + Xcode only
npx cap sync
npx cap open android              # or: npx cap open ios
```

Merge `native-templates/*`, set signing, create store products matching `IAP_CATALOG`, QA checklist §9, then Internal Testing / TestFlight.

---

*REVOXEL NEON · com.revoxel.neon · Capacitor 8 · Developer handoff single-doc*  
*Передавайте этот файл + исходники; store-сборки делаются у вас локально в Xcode / Android Studio.*
