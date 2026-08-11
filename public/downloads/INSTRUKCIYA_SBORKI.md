# REVOXEL NEON v3.11.6 — Инструкция по сборке

App ID: `com.revoxel.neon`  
Архив: `REVOXEL-NEON-FULL-v3.11.6.zip`

---

## 1. Требования

- Node.js **20 или 22**
- npm 10+
- Для Android: Android Studio
- Для iOS: Mac + Xcode 15+

---

## 2. Распаковка и установка

```bash
unzip REVOXEL-NEON-FULL-v3.11.6.zip -d revoxel-neon
cd revoxel-neon
npm ci
```

Если `npm ci` падает: `npm install`

---

## 3. Запуск в браузере (разработка)

```bash
npm run dev
```

Открыть: **http://localhost:8080**

Проверка типов:

```bash
npm run typecheck
```

---

## 4. Production web-сборка

```bash
npm run build
```

Статика: `.vercel/output/static`  
Для Capacitor:

```bash
node scripts/prepare-native.mjs
# → папка native-www
```

---

## 5. Android

```bash
npm run build
node scripts/prepare-native.mjs
npx cap sync android
npx cap open android
```

В Android Studio: Run на устройство **или** Build → Generate Signed Bundle / APK.

Дополнительно смержить при необходимости:  
`native-templates/android/AndroidManifest.snippet.xml`

---

## 6. iOS (только macOS)

```bash
npm run build
node scripts/prepare-native.mjs
npx cap add ios          # один раз
npx cap sync ios
npx cap open ios
```

В Xcode: Team / Signing, Bundle ID `com.revoxel.neon` → Archive → TestFlight.

Сниппет: `native-templates/ios/Info.plist.snippet.xml`

---

## 7. Полезные команды

| Команда | Назначение |
|---------|------------|
| `npm run dev` | Dev-сервер :8080 |
| `npm run build` | Production build |
| `npm run typecheck` | TypeScript |
| `npm run build:native` | build + prepare + cap sync |
| `node scripts/browser-smoke.mjs http://127.0.0.1:8080/` | Smoke-тест |

---

## 8. Структура проекта (кратко)

| Путь | Что это |
|------|---------|
| `src/game/GameApp.tsx` | UI + canvas loop |
| `src/game/engine.ts` | Игровая логика |
| `src/game/render.ts` | Отрисовка / камера |
| `src/game/config.ts` | Баланс, версия, ROOM |
| `android/` | Capacitor Android |
| `native-www/` | Web-ассеты для native |
| `docs/DEVELOPER_PACKAGE_v3.11.6.md` | Полная документация |

---

## 9. English one-liner

```bash
npm ci && npm run dev          # web
npm run build:native           # prepare iOS/Android assets
npx cap open android|ios       # open IDE
```

---

## 10. Версия

**3.11.6** · build `dev-handoff`

Подробнее: `START_HERE.md`, `docs/DEVELOPER_PACKAGE_v3.11.6.md`, `docs/BUILD_AND_RUN_v3.11.6.md`
