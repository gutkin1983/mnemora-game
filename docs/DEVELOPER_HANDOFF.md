# MNEMORA — Developer Handoff (RU)

## Что это

Hybrid-игра на **Capacitor 8**:
- игра = TypeScript/React/Canvas в `src/`
- `android/` = полноценный Gradle-проект
- `ios/` = полноценный Xcode-проект

Это **не** «только web». Это нормальная схема для App Store / Google Play.

## Обязательные шаги

```bash
npm ci
npm run build:native   # ОБЯЗАТЕЛЬНО
npx cap open android
npx cap open ios       # только macOS
```

### Android
- JDK 17, Android Studio, SDK
- `android/local.properties` → `sdk.dir=...`
- Debug: `cd android && ./gradlew assembleDebug`
- Release: `./gradlew bundleRelease` → AAB

### iOS
- Только Mac + Xcode 15+ + Apple Developer
- Signing → Team → Bundle `com.mnemora.game`
- Product → Archive → TestFlight

## Критерий «собрали»

1. `npm run dev` — игра в браузере
2. `npm run build:native` — OK
3. Геймплей на Android-эмуляторе/телефоне (не чёрный экран)
4. Геймплей на iOS симуляторе/TestFlight

## Типичные ошибки

| Симптом | Решение |
|---------|---------|
| «Только web» | Забыли `npm run build:native` |
| Чёрный экран | Снова `build:native`, проверить assets/public/index.html |
| sdk.dir not found | `android/local.properties` |
| iOS на Windows | Невозможно — нужен Mac |

## Команды

```bash
npm ci
npm run dev
npm run typecheck
npm run build
npm run build:native
npx cap doctor
npx cap open android
npx cap open ios
```

Bundle ID: **com.mnemora.game** · Version **1.0.0**
