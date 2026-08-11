# Как собрать Android-версию MNEMORA

**Важно:** Android можно собирать на **Windows / macOS / Linux**.
Игра — **Capacitor hybrid**: web-код + нативная оболочка Android (Gradle).

**Application ID / Bundle:** `com.mnemora.game`
**Имя:** MNEMORA
**Version:** 1.0.0 (versionCode 100)

---

## 1. Что установить

| ПО | Зачем |
|----|--------|
| **Node.js 22+** | `node -v` → v22.x |
| **JDK 17** | Gradle / Android build |
| **Android Studio** (Hedgehog+) | IDE, SDK, эмулятор, AAB |
| **Android SDK** | Platform 35 (или compileSdk проекта), Build-Tools, Platform-Tools |

Проверка:

```bash
node -v
java -version          # 17.x
echo $ANDROID_HOME     # путь к SDK
adb version            # platform-tools
```

### Переменные окружения

**macOS / Linux** (`~/.zshrc` / `~/.bashrc`):

```bash
export JAVA_HOME=$(/usr/libexec/java_home -v 17)   # macOS example
export ANDROID_HOME=$HOME/Library/Android/sdk      # macOS
# Linux часто:
# export ANDROID_HOME=$HOME/Android/Sdk
export PATH=$PATH:$ANDROID_HOME/platform-tools:$ANDROID_HOME/cmdline-tools/latest/bin
```

**Windows (User Environment):**
- `JAVA_HOME` → JDK 17
- `ANDROID_HOME` → `C:\Users\<you>\AppData\Local\Android\Sdk`
- PATH → `%ANDROID_HOME%\platform-tools`

---

## 2. Подготовить проект

Если архив из **10 частей** — склей и распакуй:

```bash
cat MNEMORA-NATIVE.part00 MNEMORA-NATIVE.part01 MNEMORA-NATIVE.part02 \
    MNEMORA-NATIVE.part03 MNEMORA-NATIVE.part04 MNEMORA-NATIVE.part05 \
    MNEMORA-NATIVE.part06 MNEMORA-NATIVE.part07 MNEMORA-NATIVE.part08 \
    MNEMORA-NATIVE.part09 > MNEMORA-NATIVE-iOS-Android-FULL.zip

unzip MNEMORA-NATIVE-iOS-Android-FULL.zip
cd MNEMORA-1.0.0
```

Проверка Android:

```bash
ls android/app/build.gradle
ls android/gradlew
ls package.json
```

---

## 3. Зависимости и native-сборка (обязательно)

```bash
npm ci
```

**Без этого шага Android Studio откроет пустые/старые assets:**

```bash
npm run build:native
```

Что делает команда:
1. `npm run build` — production web
2. `prepare-native` → папка `native-www/`
3. `npx cap sync` — копирует игру в `android/app/src/main/assets/public/`

Проверка:

```bash
test -f native-www/index.html && echo www_ok
test -f android/app/src/main/assets/public/index.html && echo android_assets_ok
npx cap doctor
```

---

## 4. local.properties (SDK path)

Создай файл `android/local.properties` (**не коммитить**):

**macOS:**
```properties
sdk.dir=/Users/YOU/Library/Android/sdk
```

**Linux:**
```properties
sdk.dir=/home/YOU/Android/Sdk
```

**Windows:**
```properties
sdk.dir=C\:\\Users\\YOU\\AppData\\Local\\Android\\Sdk
```

---

## 5. Открыть в Android Studio

```bash
npx cap open android
# или:
npm run cap:android
```

Или: **File → Open** → папка `android/`.

Дождись Gradle Sync.

---

## 6. Запуск на эмуляторе / телефоне

1. Создай AVD (Device Manager) — Pixel + API 34/35
2. Или включи USB debugging на телефоне
3. **Run ▶**

Ожидаешь: splash → MNEMORA (не чёрный экран).

Чёрный экран:

```bash
npm run build:native
npx cap open android
```

---

## 7. Debug APK (быстро)

```bash
npm run build:native
cd android
./gradlew assembleDebug
# APK:
# app/build/outputs/apk/debug/app-debug.apk
```

Установка:

```bash
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

---

## 8. Release AAB (Google Play)

### 8.1. Keystore (один раз)

```bash
keytool -genkey -v -keystore mnemora-upload.jks \
  -keyalg RSA -keysize 2048 -validity 10000 -alias mnemora
```

Положи `mnemora-upload.jks` рядом с `android/` (не в git).

### 8.2. key.properties

Файл `android/key.properties` (**секреты, не в git**):

```properties
storePassword=***
keyPassword=***
keyAlias=mnemora
storeFile=../mnemora-upload.jks
```

Подключи signing в `android/app/build.gradle`, если ещё не настроен (стандартный release signing block).

### 8.3. Сборка AAB

```bash
npm run build:native
cd android
./gradlew bundleRelease
# AAB:
# app/build/outputs/bundle/release/app-release.aab
```

Checklist:

```bash
npm run android:aab:check
```

### 8.4. Google Play Console

1. Создать приложение **MNEMORA**
2. Application ID: **com.mnemora.game**
3. Internal testing → загрузить AAB
4. Soft launch geo (например PH)
5. IAP — sku из `src/lib/monetization/iap.ts`
6. AdMob App ID в `AndroidManifest.xml` при использовании рекламы
7. Privacy Policy URL (`public/privacy.html`)

---

## 9. Переменные (analytics, опционально)

`.env` / `.env.production`:

```bash
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_APP_ID=...
VITE_FIREBASE_MEASUREMENT_ID=...
```

Затем снова:

```bash
npm run build:native
```

---

## 10. Плагины (нативные)

- `@capacitor/app`
- `@capacitor/status-bar`
- `@capacitor/splash-screen`
- `@capacitor/haptics`
- `@capacitor-community/admob`
- `@capgo/native-purchases` (Play Billing)

---

## 11. Команды «шпаргалка»

```bash
cd MNEMORA-1.0.0
npm ci
npm run build:native
npx cap open android

# Debug APK
cd android && ./gradlew assembleDebug

# Release AAB
./gradlew bundleRelease
```

После правок в `src/`:

```bash
npm run build:native
# затем Run в Android Studio или снова gradlew
```

---

## 12. Типичные ошибки

| Проблема | Решение |
|----------|---------|
| «Только web / нет Android» | Не сделали `npm run build:native` |
| Чёрный экран | `build:native`, проверить assets/public/index.html |
| sdk.dir not found | `android/local.properties` + ANDROID_HOME |
| JDK / Gradle error | Именно **JDK 17** |
| Signing failed | key.properties + keystore |
| Gradle sync fail | Android Studio → Sync, интернет для зависимостей |

---

## Коротко для разработчика

```text
1. Node 22 + JDK 17 + Android Studio + SDK
2. Распаковать полный проект (после склейки 10 частей)
3. android/local.properties → sdk.dir=...
4. npm ci
5. npm run build:native
6. npx cap open android  → Run
7. Release: ./gradlew bundleRelease → Play Console
```

---

MNEMORA 1.0.0 · Application ID com.mnemora.game · Capacitor 8
