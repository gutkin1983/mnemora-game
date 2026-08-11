# REVOXEL NEON v3.14.0 — Полная инструкция по сборке  
## Web · Android · iOS (Capacitor 8)

**Документ для передачи разработчикам.**  
Один файл: от распаковки архива до установки на устройство и подготовки к Store.

| Поле | Значение |
|------|----------|
| **Название** | REVOXEL NEON |
| **Bundle / Application ID** | `com.revoxel.neon` |
| **Версия игры (product)** | 3.14.0 (`soft-p0-p2`) |
| **Стек** | React 19 · TypeScript · Vite 8 · TanStack Start · Capacitor **8.5** |
| **WebDir (Capacitor)** | `native-www/` |
| **Android minSdk** | 24 |
| **Android compile/targetSdk** | 36 |
| **Android versionCode / versionName** | 1 / `1.0` (поднять перед релизом) |
| **Язык UI** | English |

---

# 0. Что вы получили

## 0.1 Архивы (выберите полный комплект)

| Архив | Что внутри |
|-------|------------|
| `REVOXEL-NEON-v3.14.0-FULL-iOS-Android-SOURCE.zip` | Всё в одном: `src` + `android` + `ios` + `native-www` + docs |
| **или** `…-SOURCE-CORE.zip` + `…-NATIVE-PLATFORMS.zip` | Те же файлы, двумя частями — **распаковать в одну папку** |

## 0.2 Структура проекта после распаковки

```text
REVOXEL-NEON-v3.14.0/
├── README_FULL_PACKAGE.md
├── package.json              # npm-скрипты
├── package-lock.json
├── capacitor.config.ts       # appId, webDir, plugins
├── vite.config.ts
├── tsconfig.json
├── src/                      # ★ ПОЛНЫЙ ИСХОДНЫЙ КОД ИГРЫ
│   └── game/                 # engine, UI, bosses, systems…
├── scripts/
│   ├── prepare-native.mjs    # web build → native-www
│   ├── setup-native-platforms.mjs
│   └── …
├── native-www/               # production static для WebView (после build)
├── android/                  # Capacitor Android-проект
├── ios/                      # Capacitor iOS / Xcode-проект
├── native-templates/         # сниппеты AdMob / Info.plist
├── docs/                     # баланс, soft-launch, handoff
└── artifacts/videos/         # sample gameplay video
```

## 0.3 Чего **нет** в архиве (и это нормально)

| Нет | Почему | Что сделать |
|-----|--------|-------------|
| `node_modules/` | слишком большой, пересобирается | `npm ci` |
| Подписанный APK / AAB / IPA | нужны ваши ключи и аккаунты Store | см. §7–8 |
| `google-services.json` / Firebase plist | секреты заказчика | вставить свои |
| Реальные AdMob / IAP product IDs | ваши кабинеты | §9 |

---

# 1. Требования к машинам

## 1.1 Общее (Web + Capacitor CLI)

| Компонент | Минимум | Рекомендация |
|-----------|---------|--------------|
| **Node.js** | 20.x LTS | 22.x LTS |
| **npm** | 10+ | идёт с Node |
| **Git** | любой | — |
| **ОС** | Windows 10/11, macOS 13+, Ubuntu 22+ | — |
| **RAM** | 8 GB | 16 GB |
| **Диск** | +5 GB свободно | +15 GB с SDK |

Проверка:

```bash
node -v    # v20+ или v22+
npm -v     # 10+
```

## 1.2 Только Android

| Компонент | Нужно |
|-----------|--------|
| **Android Studio** | Hedgehog / Iguana / новее |
| **Android SDK** | Platform **36**, Build-Tools 35/36 |
| **JDK** | **17** (встроенный в Android Studio ок) |
| **Эмулятор** | Pixel 6 API 34+ **или** USB-устройство с отладкой |

## 1.3 Только iOS

| Компонент | Нужно |
|-----------|--------|
| **macOS** | 13+ (Ventura/Sonoma/Sequoia) |
| **Xcode** | 15+ (лучше 16) |
| **CocoaPods** | при использовании Pods: `sudo gem install cocoapods` |
| **Apple Developer** | Team для подписи, для TestFlight — платный аккаунт |
| **Симулятор** | iPhone 15 / 16, iOS 17+ |

> **Важно:** iOS **нельзя** собрать на Windows/Linux. Нужен Mac.

---

# 2. Распаковка и установка зависимостей

## 2.1 Распаковка

### Один архив FULL

```bash
mkdir -p ~/work/revoxel-neon && cd ~/work/revoxel-neon
unzip -o /path/to/REVOXEL-NEON-v3.14.0-FULL-iOS-Android-SOURCE.zip
# файлы уже в текущей папке (или в подпапке — зайдите внутрь, где package.json)
cd <папка_с_package.json>
```

### Два архива (CORE + PLATFORMS)

```bash
mkdir -p ~/work/revoxel-neon && cd ~/work/revoxel-neon
unzip -o /path/to/REVOXEL-NEON-v3.14.0-SOURCE-CORE.zip
unzip -o /path/to/REVOXEL-NEON-v3.14.0-NATIVE-PLATFORMS.zip
# должны появиться и src/, и android/, и ios/, и native-www/
ls package.json src android ios native-www
```

## 2.2 Установка npm-зависимостей

```bash
# из корня проекта (где package.json)
npm ci
```

Если `npm ci` падает из‑за lock:

```bash
npm install
```

Успех: есть `node_modules/`, нет фатальных ошибок.

## 2.3 Диагностика Capacitor

```bash
npx cap doctor
```

Ожидаемо: Android/iOS SDK пути (на Mac оба; на Windows — Android).

---

# 3. Архитектура сборки (обязательно понять)

```text
  TypeScript / React (src/)
           │
           ▼  npm run build
  Vite + Nitro → .vercel/output/static  (или dist/)
           │
           ▼  node scripts/prepare-native.mjs
  native-www/   ← production HTML/JS/CSS + viewport meta
           │
           ▼  npx cap sync
  ┌────────┴────────┐
  ▼                 ▼
android/app/.../public    ios/App/App/public
  │                 │
  ▼                 ▼
Android Studio      Xcode
  → APK / AAB         → IPA / TestFlight
```

**Правило:** любое изменение в `src/` **не попадёт** в телефон, пока не выполнены:

```bash
npm run build
node scripts/prepare-native.mjs
npx cap sync
```

или одной командой:

```bash
npm run build:native
```

---

# 4. Web-сборка (общая для обеих платформ)

## 4.1 Проверка TypeScript

```bash
npm run typecheck
```

Должно завершиться **без** ошибок (`tsc --noEmit`).

## 4.2 Production build

```bash
npm run build
```

Что происходит:

1. Vite собирает клиент/SSR-бандл  
2. Nitro (preset vercel) кладёт static в `.vercel/output/static`  
3. `db:migrate` — если нет `DATABASE_URL`, **безопасно скипается** (для offline-игры ок)

Ожидаемые артефакты:

```text
.vercel/output/static/index.html
.vercel/output/static/assets/...
```

## 4.3 Подготовка `native-www`

```bash
node scripts/prepare-native.mjs
```

Скрипт:

1. Берёт static из `.vercel/output/static` (fallback: `dist/client`, `dist`)  
2. Полностью перезаписывает `native-www/`  
3. Вшивает mobile viewport: `viewport-fit=cover`, `user-scalable=no`, safe-area, touch styles  

Проверка:

```bash
test -f native-www/index.html && echo OK_NATIVE_WWW
ls native-www | head
```

## 4.4 Sync в нативные проекты

```bash
npx cap sync
```

Копирует `native-www` →:

- `android/app/src/main/assets/public`
- `ios/App/App/public`

Обновляет плагины Capacitor.

**Одной командой (рекомендуется после каждого изменения кода):**

```bash
npm run build:native
```

---

# 5. Сборка Android (подробно)

## 5.1 Открыть проект

```bash
npx cap open android
# или: npm run cap:android
```

Откроется **Android Studio**. Первый раз — Gradle Sync (может занять 5–20 мин).

Если Studio не открылась:

```bash
# открыть папку вручную
# File → Open → .../android
```

## 5.2 SDK / Gradle

В Android Studio:

1. **Settings → Languages & Frameworks → Android SDK**  
   - SDK Platforms: **Android 14/15/16** (API 34–36)  
   - SDK Tools: Android SDK Build-Tools, Platform-Tools, Emulator  
2. Дождаться **Gradle Sync** без красных ошибок  
3. JDK: **17** (File → Settings → Build → Gradle → Gradle JDK)

`android/variables.gradle` (уже в проекте):

```gradle
minSdkVersion = 24
compileSdkVersion = 36
targetSdkVersion = 36
```

## 5.3 Запуск на эмуляторе / устройстве (Debug)

1. Создать AVD: Device Manager → Pixel 6 → API 34+  
2. Или подключить телефон: USB debugging ON  
3. Кнопка **Run ▶** (app)  

Или CLI:

```bash
cd android
./gradlew assembleDebug
# APK:
# android/app/build/outputs/apk/debug/app-debug.apk
```

Установка:

```bash
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

## 5.4 Версии приложения (перед релизом)

Файл: `android/app/build.gradle`

```gradle
defaultConfig {
    applicationId "com.revoxel.neon"
    versionCode 2          // каждый upload в Play +1
    versionName "1.0.1"    // видимая версия
}
```

## 5.5 Подпись Release (AAB для Google Play)

### 5.5.1 Создать keystore (один раз, хранить в сейфе)

```bash
keytool -genkey -v -keystore revoxel-neon-release.jks \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -alias revoxel
```

### 5.5.2 `android/key.properties` (не коммитить в git)

```properties
storePassword=***
keyPassword=***
keyAlias=revoxel
storeFile=/absolute/path/to/revoxel-neon-release.jks
```

### 5.5.3 Подключить signing в `android/app/build.gradle`

(если ещё не добавлено — типовой блок)

```gradle
def keystorePropertiesFile = rootProject.file("key.properties")
def keystoreProperties = new Properties()
if (keystorePropertiesFile.exists()) {
    keystoreProperties.load(new FileInputStream(keystorePropertiesFile))
}

android {
    ...
    signingConfigs {
        release {
            if (keystorePropertiesFile.exists()) {
                keyAlias keystoreProperties['keyAlias']
                keyPassword keystoreProperties['keyPassword']
                storeFile file(keystoreProperties['storeFile'])
                storePassword keystoreProperties['storePassword']
            }
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release
            minifyEnabled false
        }
    }
}
```

### 5.5.4 Собрать AAB

```bash
cd android
./gradlew bundleRelease
# → app/build/outputs/bundle/release/app-release.aab
```

Или: Android Studio → **Build → Generate Signed Bundle / APK → Android App Bundle**.

## 5.6 Загрузка в Google Play Console

1. Создать приложение `REVOXEL NEON`, package `com.revoxel.neon`  
2. **Internal testing** → upload AAB  
3. Заполнить Store listing, content rating, privacy policy URL  
4. Протестировать Internal → Closed → Production  

## 5.7 Типичные ошибки Android

| Симптом | Решение |
|---------|---------|
| Белый/чёрный экран | Пересобрать `npm run build:native`, проверить `native-www/index.html` |
| `assets not found` | `npx cap sync android` |
| Gradle SDK not found | Установить SDK 36 в SDK Manager |
| `minSdk` conflict | plugins требуют 24+ — уже ок |
| AdMob crash | вставить App ID в Manifest (см. §9) |
| IAP не работает | product IDs + Google Play Billing setup |

---

# 6. Сборка iOS (подробно, только Mac)

## 6.1 Подготовка

```bash
cd /path/to/project
npm ci
npm run build:native
```

Если папки `ios/` нет:

```bash
npx cap add ios
npx cap sync ios
```

## 6.2 Открыть Xcode

```bash
npx cap open ios
# открывает ios/App/App.xcodeproj (или workspace)
```

## 6.3 Signing & Capabilities

В Xcode:

1. Выбрать target **App**  
2. **Signing & Capabilities**  
   - Team: ваш Apple Developer Team  
   - Bundle Identifier: **`com.revoxel.neon`** (или ваш, если меняете везде)  
3. Automatically manage signing — ON для debug  

## 6.4 Deployment target

Рекомендация: **iOS 15+** (или 16+).  
Проверить: Project → App → General → Minimum Deployments.

## 6.5 Запуск на симуляторе

1. Выбрать iPhone 15 / 16 simulator  
2. **Run ▶**  

## 6.6 Запуск на физическом iPhone

1. USB + Trust  
2. Device в списке Run destinations  
3. На телефоне: Settings → General → VPN & Device Management → Trust developer  

## 6.7 Archive → TestFlight / App Store

1. Destination: **Any iOS Device (arm64)**  
2. Product → **Archive**  
3. Organizer → **Distribute App**  
   - App Store Connect  
   - Upload  
4. В [App Store Connect](https://appstoreconnect.apple.com): TestFlight → internal testers → External → Submit for Review  

## 6.8 Версии iOS

- **Marketing Version** (`CFBundleShortVersionString`) — например `1.0.1`  
- **Build** (`CFBundleVersion`) — целое, **уникальное** на каждый upload  

Xcode → General → Identity.

## 6.9 CocoaPods / SPM

Проект Capacitor 8 часто использует **SPM** (`Package.swift`).  
Если в команде просят Pods:

```bash
cd ios/App
pod install
open App.xcworkspace   # не .xcodeproj
```

## 6.10 Типичные ошибки iOS

| Симптом | Решение |
|---------|---------|
| Black screen после splash | `build:native` + safe-area meta; проверить WebView URL |
| Code signing error | Team, Bundle ID, provisioning |
| Plugin not found | `npx cap sync ios`, clean build folder |
| App Transport / ATS | https scheme уже в cap config |
| AdMob missing ID | `GADApplicationIdentifier` в Info.plist (см. §9) |

---

# 7. Локальная web-проверка (до native)

Полезно отловить баги без Studio/Xcode:

```bash
npm run dev
# → http://0.0.0.0:8080  (preview / localhost:8080)
```

Production preview:

```bash
npm run build
npx vite preview --host 0.0.0.0 --port 8080
```

Чеклист геймплея:

1. Home: PLAY FREE, shop, BP track  
2. Draft ability → stage 1 combat  
3. Auto-fire + move  
4. Stage 3 treasure → chest  
5. Elite banner  
6. Boss stage 5 → HP bar / enrage  
7. Death → revive / ALMOST  

---

# 8. Чеклист «готово к soft launch»

## 8.1 Техника

- [ ] `npm run typecheck` — clean  
- [ ] `npm run build` — clean  
- [ ] `npm run build:native` — clean  
- [ ] Android Debug install — home не чёрный  
- [ ] iOS Simulator / device — home не чёрный  
- [ ] Portrait only (проверьте манифест / Info.plist)  
- [ ] Back button Android не убивает WebView некорректно  
- [ ] Safe area (notch / home indicator)  

## 8.2 Контент / mono

- [ ] Privacy Policy URL  
- [ ] Age rating questionnaire  
- [ ] Ads disclosure (если AdMob)  
- [ ] IAP products созданы в консолях  
- [ ] Analytics (Firebase) — опционально, `docs/FIREBASE_ANALYTICS.md`  

## 8.3 Версии

| Место | Android | iOS |
|-------|---------|-----|
| Store build number | versionCode ++ | CFBundleVersion ++ |
| User-facing | versionName | CFBundleShortVersionString |
| In-game | `GAME_IDENTITY.version` в `src/game/config.ts` | то же (web bundle) |

---

# 9. Плагины: AdMob, IAP, Firebase

## 9.1 Уже в `package.json`

| Plugin | Назначение |
|--------|------------|
| `@capacitor/haptics` | вибрация |
| `@capacitor/splash-screen` | сплэш |
| `@capacitor/status-bar` | статус-бар |
| `@capacitor/app` | lifecycle |
| `@capacitor-community/admob` | rewarded ads |
| `@capgo/native-purchases` | IAP |

## 9.2 AdMob (Android)

См. `native-templates/android/AndroidManifest.snippet.xml`  

В `AndroidManifest.xml` application:

```xml
<meta-data
  android:name="com.google.android.gms.ads.APPLICATION_ID"
  android:value="ca-app-pub-XXXXXXXX~YYYYYYYY"/>
```

## 9.3 AdMob (iOS)

См. `native-templates/ios/Info.plist.snippet.xml`  

```xml
<key>GADApplicationIdentifier</key>
<string>ca-app-pub-XXXXXXXX~YYYYYYYY</string>
```

## 9.4 IAP

- App Store Connect → In-App Purchases  
- Google Play Console → Monetize → Products  
- ID должны совпадать с кодом магазина в `src/game` (skins/weapons)  

## 9.5 Firebase (опционально)

- Android: положить `google-services.json` в `android/app/`  
- iOS: `GoogleService-Info.plist` в Xcode target  
- Док: `docs/FIREBASE_ANALYTICS.md`  

---

# 10. Повседневный workflow разработчика

## 10.1 Изменили только `src/` (логика/UI)

```bash
npm run typecheck
npm run build:native
# Android Studio / Xcode: Run снова
# (иногда достаточно Reload, но после cap sync надёжнее Re-run)
```

## 10.2 Изменили `capacitor.config.ts` или плагины

```bash
npm install   # если новый package
npx cap sync
```

## 10.3 Изменили только native (иконки, splash)

- Android: `android/app/src/main/res/`  
- iOS: Assets.xcassets в Xcode  
- Затем clean rebuild  

## 10.4 Live reload (dev, не для стора)

В `capacitor.config.ts` временно (не коммитить в release):

```ts
server: {
  url: 'http://ВАШ_LAN_IP:8080',
  cleartext: true,
}
```

```bash
npm run dev
npx cap sync
# Run native — грузит с dev-сервера
```

---

# 11. npm-скрипты (шпаргалка)

| Команда | Действие |
|---------|----------|
| `npm run dev` | Dev-сервер 0.0.0.0:8080 |
| `npm run typecheck` | TypeScript check |
| `npm run build` | Production web build |
| `npm run build:native` | build + prepare-native + **cap sync** |
| `npm run cap:sync` | prepare-native + cap sync (без full rebuild если static есть) |
| `npx cap open android` | Android Studio |
| `npx cap open ios` | Xcode |
| `npx cap doctor` | Диагностика окружения |
| `npm run ship:check` | typecheck + build + prepare-native |

---

# 12. QA на устройстве (обязательный smoke)

После первой установки:

| # | Шаг | Ожидание |
|---|-----|----------|
| 1 | Холодный старт | Splash → Home, **не** чёрный экран |
| 2 | PLAY FREE | Draft 3 cards |
| 3 | Выбор способности | Карта, старт боя |
| 4 | Движение пальцем | Герой ходит, auto-shoot |
| 5 | Убийства | Монеты, XP, level-up draft |
| 6 | Treasure (каждые ~3) | Подсказка, сундук, лут |
| 7 | Elite | Баннер, tougher foe |
| 8 | Boss (каждые 5) | Intro, HP bar, enrage |
| 9 | Death | Death cam → revive / ALMOST |
| 10 | Shop | Скины/оружие, equip |
| 11 | Haptics | Отдача на реальном устройстве |
| 12 | Background/foreground | App resume без краша |

---

# 13. Troubleshooting (расширенный)

### «Чёрный экран на iPad/iPhone»

1. `npm run build:native`  
2. Убедиться, что в `native-www/index.html` есть `viewport-fit=cover`  
3. Clean Build Folder в Xcode  
4. Удалить app с устройства → reinstall  

### «Старый билд игры на телефоне»

Web-ассеты закешировались / не sync:

```bash
npm run build:native
# full reinstall app
```

### «Typecheck / build падает»

```bash
rm -rf node_modules
npm ci
npm run typecheck
npm run build
```

### «cap sync: webDir not found»

Нет `native-www` → сначала `npm run build && node scripts/prepare-native.mjs`.

### «Gradle: Unsupported class file»

Неверный JDK — поставить **17**.

### «Xcode: Unable to boot simulator»

Xcode → Settings → Platforms → скачать iOS runtime.

---

# 14. Безопасность и секреты

**Не класть в git / публичный zip:**

- `*.jks` / keystore passwords  
- `key.properties`  
- `google-services.json` / `GoogleService-Info.plist` (если production)  
- AdMob / API private keys  
- App Store Connect API keys  

В архиве для разработчиков — **исходники и unsigned native projects**, без ваших production secrets.

---

# 15. Контакты по файлам документации

| Файл | Тема |
|------|------|
| **Этот файл** `ИНСТРУКЦИЯ_СБОРКИ_ПОЛНАЯ_v3.14.0.md` | Полная сборка |
| `docs/MOBILE_HANDOFF_v3.14.0.md` | Краткий handoff |
| `docs/IOS_ANDROID_LAUNCH.md` | Store launch notes |
| `docs/CAPACITOR.md` | Capacitor deep dive |
| `docs/SOFT_LAUNCH_P0_P2_v3.14.0.md` | Фичи soft-launch |
| `docs/FIREBASE_ANALYTICS.md` | Analytics |
| `README_FULL_PACKAGE.md` | Содержимое zip |
| `HOW_TO_UNPACK_FULL.md` | Склейка двух zip |

---

# 16. Минимальный «happy path» (скопировать разработчику)

```bash
# === Mac или Windows (Android) ===
cd revoxel-neon   # корень с package.json
npm ci
npm run typecheck
npm run build:native

# Android
npx cap open android
# Run ▶  →  debug APK
# Release: Build → Generate Signed Bundle

# === Только Mac ===
npx cap open ios
# Signing Team → Run ▶
# Product → Archive → TestFlight
```

---

# 17. Версия документа

| | |
|--|--|
| **Doc version** | 3.14.0 |
| **Game build** | soft-p0-p2 |
| **Capacitor** | 8.5.x |
| **Date** | 2026-08-07 |
| **App ID** | `com.revoxel.neon` |

---

*Конец инструкции. При расхождении с кодом приоритет у `package.json`, `capacitor.config.ts` и актуального `src/`.*
