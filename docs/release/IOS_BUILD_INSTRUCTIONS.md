# Как собрать iOS-версию MNEMORA

**Важно:** iOS собирается **только на Mac** (нужны Xcode и Apple Developer).
Игра — **Capacitor hybrid**: web-код + нативная оболочка iOS.

**Bundle ID:** `com.mnemora.game`
**Имя:** MNEMORA
**Version:** 1.0.0

---

## 1. Что установить на Mac

| ПО | Зачем |
|----|--------|
| **macOS** | Обязательно |
| **Xcode 15+** (App Store) | Сборка, симулятор, Archive |
| **Command Line Tools** | `xcode-select --install` |
| **Node.js 22+** | `node -v` → v22.x |
| **Apple Developer** ($99/год) | TestFlight / App Store |

Проверка:

```bash
node -v
xcodebuild -version
xcode-select -p
```

---

## 2. Подготовить проект

Если архив из **10 частей** — сначала склей и распакуй:

```bash
# после извлечения part00…part09:
cat MNEMORA-NATIVE.part00 MNEMORA-NATIVE.part01 MNEMORA-NATIVE.part02 \
    MNEMORA-NATIVE.part03 MNEMORA-NATIVE.part04 MNEMORA-NATIVE.part05 \
    MNEMORA-NATIVE.part06 MNEMORA-NATIVE.part07 MNEMORA-NATIVE.part08 \
    MNEMORA-NATIVE.part09 > MNEMORA-NATIVE-iOS-Android-FULL.zip

unzip MNEMORA-NATIVE-iOS-Android-FULL.zip
cd MNEMORA-1.0.0
```

Проверка, что iOS на месте:

```bash
ls ios/App/App.xcodeproj
ls package.json
```

---

## 3. Зависимости и native-сборка (обязательно)

```bash
npm ci
```

**Без этого шага Xcode откроет пустую/старую оболочку:**

```bash
npm run build:native
```

Что делает команда:
1. `npm run build` — production web
2. `prepare-native` → папка `native-www/`
3. `npx cap sync` — копирует игру в `ios/App/App/public/`

Проверка:

```bash
test -f native-www/index.html && echo www_ok
test -f ios/App/App/public/index.html && echo ios_assets_ok
npx cap doctor
```

---

## 4. Открыть в Xcode

```bash
npx cap open ios
# или:
npm run cap:ios
```

Откроется проект: `ios/App/App.xcodeproj` (или workspace).

---

## 5. Настройка Signing в Xcode

1. Слева выбери target **App**
2. **Signing & Capabilities**
3. **Team** — твоя Apple Developer команда
4. **Bundle Identifier:** `com.mnemora.game`
   - если занят — временно свой, например `com.yourstudio.mnemora`
5. Включи **Automatically manage signing** (для старта)

Схема: **App**
Device: симулятор (iPhone 15) или реальный iPhone.

---

## 6. Запуск на симуляторе / телефоне

- Выбери симулятор → кнопка **Run ▶**
- Или подключи iPhone (Developer Mode) → Run

Ожидаешь: splash → экран MNEMORA (не чёрный экран).
Чёрный экран → снова:

```bash
npm run build:native
npx cap open ios
```

---

## 7. Сборка для TestFlight / App Store

1. В Xcode: device = **Any iOS Device (arm64)**
2. Меню **Product → Archive**
3. Organizer → **Distribute App**
4. **App Store Connect** → Upload
5. https://appstoreconnect.apple.com → **TestFlight**
6. Дождись обработки → добавь тестировщиков

Перед первой загрузкой в ASC создай приложение:
- Name: **MNEMORA**
- Bundle ID: **com.mnemora.game**
- Privacy Policy URL (залей `public/privacy.html` на хостинг)
- Support URL (`public/support.html`)

---

## 8. Переменные (по желанию, analytics)

Файл `.env` / `.env.production` (не в git):

```bash
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_APP_ID=...
VITE_FIREBASE_MEASUREMENT_ID=...
```

Потом снова:

```bash
npm run build:native
```

---

## 9. IAP / Ads (позже)

Плагины:
- `@capgo/native-purchases` (StoreKit)
- `@capacitor-community/admob`

Для стора:
- продукты IAP в App Store Connect (sku из `src/lib/monetization/iap.ts`)
- AdMob iOS App ID

На первом TestFlight можно без живых покупок — проверить запуск и геймплей.

---

## 10. Команды «шпаргалка»

```bash
cd MNEMORA-1.0.0
npm ci
npm run build:native      # всегда после правок web-кода
npx cap open ios
# в Xcode: Run или Archive → TestFlight
```

После любых правок в `src/`:

```bash
npm run build:native
```

---

## 11. Типичные ошибки

| Проблема | Решение |
|----------|---------|
| «Нет iOS / только web» | Не сделали `npm run build:native` |
| Чёрный экран | `build:native`, проверить `ios/App/App/public/index.html` |
| Signing failed | Team + уникальный Bundle ID |
| Archive greyed out | Выбрать **Any iOS Device**, не симулятор |
| Нет Mac | iOS **нельзя** собрать на Windows |

---

## Коротко для разработчика

```text
1. Mac + Xcode 15 + Node 22 + Apple Developer
2. Распаковать полный проект (после склейки 10 частей)
3. npm ci
4. npm run build:native
5. npx cap open ios
6. Signing → Team, Bundle com.mnemora.game
7. Run на симуляторе
8. Product → Archive → TestFlight
```

---

MNEMORA 1.0.0 · Bundle ID com.mnemora.game · Capacitor 8
