# MNEMORA 1.0.0

**Mobile hybrid game** (Capacitor 8) · Bundle ID: `com.mnemora.game`

One codebase → Web + **Android** + **iOS**. Not web-only.

## Quick start (developers)

```bash
# 1) Get the repo (pick one)
#    git clone <url-from-owner>
#    OR: git clone MNEMORA.bundle MNEMORA
#    OR: unzip MNEMORA-SOURCE.zip && cd MNEMORA-1.0.0

cd MNEMORA   # or MNEMORA-1.0.0

# 2) Install
# Need: Node.js 22+
npm ci

# 3) REQUIRED before Android Studio / Xcode
npm run build:native

# 4) Open native IDEs
npx cap open android   # Windows/Mac/Linux + Android Studio + JDK 17
npx cap open ios       # Mac only + Xcode 15+
```

## Why `build:native`?

```
src/  →  npm run build  →  native-www/  →  cap sync  →  android/ + ios/
```

Without this step, Android/iOS shells look empty → "they only gave us web".

## Docs

| File | Content |
|------|---------|
| [docs/DEVELOPER_HANDOFF.md](docs/DEVELOPER_HANDOFF.md) | Full handoff (RU) |
| [docs/NATIVE_IOS_ANDROID_BUILD.md](docs/NATIVE_IOS_ANDROID_BUILD.md) | Native build |
| [docs/release/BUILD_AND_SHIP.md](docs/release/BUILD_AND_SHIP.md) | Ship checklist |
| [docs/release/ANDROID_BUILD_INSTRUCTIONS.md](docs/release/ANDROID_BUILD_INSTRUCTIONS.md) | Android |
| [docs/release/IOS_BUILD_INSTRUCTIONS.md](docs/release/IOS_BUILD_INSTRUCTIONS.md) | iOS |

## Identity

- App name: **MNEMORA**
- Application ID: **com.mnemora.game**
- Monetization: Looks ≠ Power (cosmetics, no pay-to-win ATK)

## Stack

React 19 · TypeScript · Vite · Capacitor 8 · TanStack · Tailwind
