# MNEMORA 1.0.0

**Hybrid mobile game** (Capacitor 8) · Bundle / Application ID: **`com.mnemora.game`**

One codebase → Web + **Android** + **iOS** (not web-only).

## Quick start

```bash
git clone https://github.com/gutkin1983/mnemora-game.git
cd mnemora-game

# Need Node.js 22+
npm ci

# REQUIRED before Android Studio / Xcode
npm run build:native

npx cap open android   # Android Studio + JDK 17
npx cap open ios       # macOS + Xcode 15+ only
```

Without `npm run build:native`, native shells look empty.

## Build docs

| Doc | |
|-----|--|
| [docs/DEVELOPER_HANDOFF.md](docs/DEVELOPER_HANDOFF.md) | Handoff (RU) |
| [docs/NATIVE_IOS_ANDROID_BUILD.md](docs/NATIVE_IOS_ANDROID_BUILD.md) | Native build |
| [docs/release/BUILD_AND_SHIP.md](docs/release/BUILD_AND_SHIP.md) | Ship checklist |
| [docs/release/ANDROID_BUILD_INSTRUCTIONS.md](docs/release/ANDROID_BUILD_INSTRUCTIONS.md) | Android AAB |
| [docs/release/IOS_BUILD_INSTRUCTIONS.md](docs/release/IOS_BUILD_INSTRUCTIONS.md) | iOS TestFlight |

## Android (short)

```bash
npm run build:native
# android/local.properties → sdk.dir=...
npx cap open android
# or: cd android && ./gradlew assembleDebug
# release AAB: ./gradlew bundleRelease
```

## iOS (short, Mac only)

```bash
npm run build:native
npx cap open ios
# Xcode → Signing (Team) → Run / Archive → TestFlight
```

## Stack

React 19 · TypeScript · Vite · Capacitor 8 · TanStack · Tailwind

## Identity

- App name: **MNEMORA**
- Application ID: **com.mnemora.game**
- Monetization principle: Looks ≠ Power (cosmetics, no pay-to-win ATK)

## Security

Do not commit `.env`, keystores, or tokens. See [SECURITY.md](SECURITY.md).
