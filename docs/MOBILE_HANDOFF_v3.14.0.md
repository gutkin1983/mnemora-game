# REVOXEL NEON v3.14.0 — Mobile handoff (iOS + Android)

**App ID:** `com.revoxel.neon`  
**Name:** REVOXEL NEON  
**Stack:** React 19 + Vite + Capacitor 8  
**Build:** `soft-p0-p2` (boss/elite balance + soft-launch P0–P2 pack)

---

## Package contents

| Path | Description |
|------|-------------|
| `src/` | Full game source |
| `native-www/` | Production web assets for Capacitor WebView |
| `android/` | Capacitor Android project (synced) |
| `capacitor.config.ts` | Cap config |
| `package.json` | Scripts + deps |
| `artifacts/videos/revoxel-neon-v3.14-gameplay.mp4` | Gameplay video (mobile viewport sim) |
| `docs/` | Balance, USP, soft-launch notes |
| `START_HERE.md` / this file | Entry points |

> IPA/APK **signing** requires your Mac (Xcode) / Android Studio + keystore. This sandbox ships **project + web bundle**, not store binaries.

---

## Prerequisites (developers)

| Platform | Need |
|----------|------|
| Both | Node 20+, npm |
| Android | Android Studio (SDK 34+), JDK 17 |
| iOS | **macOS** + Xcode 15+, CocoaPods, Apple Developer account |

---

## One-time setup

```bash
# 1) unpack archive
cd REVOXEL-NEON-v3.14.0-MOBILE

# 2) install JS deps
npm ci
# if lock issues: npm install

# 3) ensure platforms exist
npm run native:setup
# or:
# npx cap add android
# npx cap add ios   # Mac only
```

---

## Rebuild web → native (every code change)

```bash
npm run typecheck
npm run build
node scripts/prepare-native.mjs
npx cap sync
```

Shortcut:

```bash
npm run build:native
```

---

## Android — run / release

```bash
npx cap open android
# Android Studio → Run on device/emulator
# Release: Build → Generate Signed Bundle / APK
#  - package: com.revoxel.neon
#  - set signing keystore in android/
```

CLI alternative (device connected):

```bash
cd android && ./gradlew assembleDebug
# APK: android/app/build/outputs/apk/debug/app-debug.apk
```

**Checklist Android**
- [ ] Portrait lock in manifest (Capacitor default ok)
- [ ] AdMob app id in `AndroidManifest` (see `native-templates/android/`)
- [ ] IAP product ids match store
- [ ] Test: home → play → boss → death/almost → shop

---

## iOS — run / release (Mac)

```bash
npx cap add ios          # if missing
npx cap sync ios
npx cap open ios
# Xcode → select Team → Run on device / Simulator
# Archive → Distribute App → App Store Connect / TestFlight
```

**Info.plist / capabilities**
- Portrait only
- Background modes only if needed (audio optional)
- Privacy strings if you use ads/tracking
- AdMob GADApplicationIdentifier
- Associated domains only if deep links

**Checklist iOS**
- [ ] Bundle ID `com.revoxel.neon`
- [ ] Signing team
- [ ] Safe area / notch (viewport-fit=cover already in prepare-native)
- [ ] No black screen on launch (SplashScreen plugin configured)
- [ ] Test on physical device (WebView performance)

---

## Capacitor plugins (already in package.json)

| Plugin | Use |
|--------|-----|
| `@capacitor/haptics` | Shoot / hit / enrage |
| `@capacitor/splash-screen` | Launch |
| `@capacitor/status-bar` | Dark chrome |
| `@capacitor/app` | Lifecycle |
| `@capacitor-community/admob` | Rewarded ads (wire store ids) |
| `@capgo/native-purchases` | IAP skins/weapons |

Wire real ad unit / IAP product IDs before production soft launch.

---

## Gameplay video

File: `artifacts/videos/revoxel-neon-v3.14-gameplay.mp4`  
~mobile 390×844 simulation: **Home → Shop → Play → rooms → elite/boss feel**

This is **not** a physical device capture; use for stakeholders / ASO draft. Re-record on device for store.

---

## Version / features in this build

- v3.14.0 soft-launch pack (boss prep heal, treasure UX, hit juice, EVO banner, boss HUD, almost-retry, BP track, haptics)
- Elite P0–P2 + damage balance
- Boss balance v3.13.4
- English only
- Fair mon (no energy wall)

---

## Support paths for engineers

| Doc | Topic |
|-----|--------|
| `docs/CAPACITOR.md` | Cap deep dive |
| `docs/IOS_ANDROID_LAUNCH.md` | Store checklist |
| `docs/FIREBASE_ANALYTICS.md` | Analytics |
| `docs/SOFT_LAUNCH_P0_P2_v3.14.0.md` | Feature pack |
| `docs/COMPETITIVE_PLAYTEST_v3.14.0.md` | if present |

---

## Quick verify after install

1. Cold start → home (not black)
2. PLAY FREE → draft → stage 1 combat
3. Joystick + auto fire
4. Stage 3 treasure → chest open
5. Stage 5 boss → HP bar + enrage
6. Death → ALMOST! or revive
7. Shop skins/weapons
8. Haptics on device (not simulator always)

---

© REVOXEL NEON handoff for external developers · 2026-08-07
