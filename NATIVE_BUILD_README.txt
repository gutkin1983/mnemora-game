MNEMORA — iOS + Android: это НЕ «только web»
============================================

Архитектура
-----------
MNEMORA — hybrid (Capacitor 8):
  • Игровой код = TypeScript/React/Canvas (web)
  • iOS/Android = НАТИВНЫЕ оболочки (WebView + plugins)
  • Это стандарт для App Store / Google Play (как у многих hybridcasual)

Без шагов ниже Studio/Xcode «пустые» — web-ассеты не скопированы.

Bundle ID:  com.mnemora.game
App name:   MNEMORA
Version:    1.0.0

================================================
БЫСТРЫЙ СТАРТ (после распаковки ЭТОГО архива)
================================================

1) Требования
   • Node.js 22+
   • Android: Android Studio + JDK 17 + SDK
   • iOS:    macOS + Xcode 15+ (только Mac)

2) Установка
   cd MNEMORA-1.0.0   # или корень распаковки, где package.json
   npm ci

3) Сборка native (ОБЯЗАТЕЛЬНО)
   npm run build:native

   Эта команда делает:
     a) npm run build          → web production
     b) prepare-native.mjs     → папка native-www/
     c) npx cap sync           → копирует в android/ и ios/

4) Открыть IDE
   npx cap open android     # Android Studio
   npx cap open ios         # Xcode (Mac)

5) Запуск
   Android Studio: Run ▶ на эмулятор/телефон
   Xcode:          Run ▶ на симулятор/Device
                   Archive → TestFlight для стора

================================================
ЕСЛИ ГОВОРЯТ «ТОЛЬКО WEB» — ЧТО НЕ ТАК
================================================

Ошибка мышления:
  «Нет папок Swift/Kotlin game engine = только web»

Факт:
  android/   — полноценный Android Gradle project
  ios/       — полноценный Xcode project
  native-www/— web-сборка, которую WebView грузит как приложение
  plugins: AdMob, IAP (native-purchases), Haptics, Splash, StatusBar

Ошибка сборки:
  Открыли android/ БЕЗ  npm run build:native
  → assets/public пустой или старый → чёрный экран

Исправление:
  npm run build:native
  затем снова open android / ios

================================================
ANDROID AAB (релиз)
================================================

# 1. sdk
echo "sdk.dir=$HOME/Library/Android/sdk" > android/local.properties   # macOS
# Linux: $HOME/Android/Sdk
# Windows: sdk.dir=C\:\\Users\\YOU\\AppData\\Local\\Android\\Sdk

# 2. build
npm run build:native
cd android
./gradlew bundleRelease
# app/build/outputs/bundle/release/app-release.aab

Signing: android/key.properties + keystore (не в git).

================================================
iOS TestFlight
================================================

npm run build:native
npx cap open ios
# Signing & Capabilities → Team
# Product → Archive → Distribute App → TestFlight

Privacy/Support: host public/privacy.html и public/support.html

================================================
ПРОВЕРКА
================================================

test -f package.json
test -d android/app
test -d ios/App
npm run build:native
test -f native-www/index.html
test -f android/app/src/main/assets/public/index.html
npx cap doctor

================================================
КОМАНДЫ
================================================

npm ci
npm run dev                 # web preview :8080
npm run build:native        # ОБЯЗАТЕЛЬНО перед IDE
npx cap open android
npx cap open ios
npx cap sync
npx cap doctor

Документы:
  docs/NATIVE_IOS_ANDROID_BUILD.md
  docs/release/BUILD_AND_SHIP.md
  MNEMORA-BUILD-ENVIRONMENT.docx
