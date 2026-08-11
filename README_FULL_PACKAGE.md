# REVOXEL NEON v3.14.0 — FULL iOS + Android SOURCE

**No code cut. Full quality.**

## Contents

| Folder / file | Description |
|---------------|-------------|
| `src/` | **Full game source** (engine, UI, systems, art pipelines) |
| `native-www/` | Production web bundle for Capacitor WebView |
| `android/` | Capacitor **Android** project (synced) |
| `ios/` | Capacitor **iOS** Xcode project (synced) |
| `scripts/` | build, prepare-native, QA |
| `docs/` | balance, soft-launch, mobile handoff |
| `capacitor.config.ts` | App ID `com.revoxel.neon` |
| `package.json` | deps + scripts |
| `artifacts/videos/` | gameplay sample |

**Not included (reinstallable):** `node_modules/` — run `npm ci` after unpack.

## Quick start

```bash
# 1) unpack
cd REVOXEL-NEON-v3.14.0-FULL-iOS-Android-SOURCE

# 2) JS deps
npm ci

# 3) (optional) rebuild web → native if you change code
npm run build
node scripts/prepare-native.mjs
npx cap sync

# 4a) Android Studio
npx cap open android

# 4b) iOS — Mac + Xcode only
npx cap open ios
# first time on Mac: cd ios/App && pod install   # if CocoaPods used
```

## App

- **ID:** `com.revoxel.neon`
- **Name:** REVOXEL NEON
- **Version:** 3.14.0 soft-p0-p2

See `docs/MOBILE_HANDOFF_v3.14.0.md` for store / signing checklist.
