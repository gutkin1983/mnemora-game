# MNEMORA — Release package

**MNEMORA** is a one-thumb action roguelite: auto-fire combat where **your dash leaves an Echo** — a ghost that keeps shooting while you reposition.

| | |
|--|--|
| Platforms | Web (Vite), iOS & Android (Capacitor 8) |
| Bundle ID | `com.mnemora.game` |
| Version | 1.0.0 |
| Monetization | Fair hybrid: cosmetics / BP / ads · **no power IAP** |
| Soft launch | Philippines → Indonesia → Brazil recommended |

## Package contents

- Full game source (`src/`, `public/`, config)
- Native projects `android/`, `ios/` (after `cap sync`)
- Store soft-launch kit `store/soft-ph/`
- Build & store docs in this folder

## Quick start (web)

```bash
npm ci
npm run dev          # http://0.0.0.0:8080
npm run build
npm run typecheck
```

## Native

```bash
npm run build:native   # web build → native-www → cap sync
npx cap open android
npx cap open ios       # macOS + Xcode
```

See **BUILD_AND_SHIP.md** for signed AAB / TestFlight steps.
