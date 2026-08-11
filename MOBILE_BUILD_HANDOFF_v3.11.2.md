# REVOXEL NEON — Mobile build handoff v3.11.2

**Date:** 2026-08-07  
**App ID:** `com.revoxel.neon`  
**Name:** REVOXEL NEON  

---

## What was built in this environment

| Target | Status | Artifact |
|--------|--------|----------|
| Web production | ✅ | `native-www/` (from `npm run build`) |
| Capacitor Android project | ✅ | `android/` + archive below |
| Capacitor iOS project | ⚠️ needs **Mac + Xcode** | Build kit archive |
| Debug APK / IPA in CI | ❌ no Android SDK / Xcode here | Your machine |

### Archives

| File | Contents |
|------|----------|
| `REVOXEL-NEON-ANDROID-PROJECT-v3.11.2.tar.gz` | Full `android/` + `native-www` + cap config |
| `REVOXEL-NEON-IOS-BUILD-KIT-v3.11.2.tar.gz` | Source + `native-www` for Mac iOS setup |
| `REVOXEL-NEON-NATIVE-WWW-v3.11.2.tar.gz` | Web assets only for `cap sync` |

### Gameplay video (mobile simulation)

| File | Notes |
|------|--------|
| `artifacts/videos/revoxel-neon-mobile-sim.mp4` | ~35s, 390×844 (iPhone), home → shop → play |
| `artifacts/videos/revoxel-neon-mobile-sim.webm` | Same, WebM |

This is a **device-class browser simulation** (touch + mobile UA), not a recording of a physical TestFlight/Play install.

---

## Android (your machine / Android Studio)

```bash
# 1) unpack archive or use workspace
cd /path/to/workspace   # or extract ANDROID-PROJECT archive

# 2) install deps if needed
npm ci

# 3) rebuild web + sync (if you change code)
npm run build
node scripts/prepare-native.mjs
npx cap sync android

# 4) open Android Studio
npx cap open android

# 5) Run on device/emulator → Build → Generate Signed Bundle / APK
```

Merge snippets if needed:  
`native-templates/android/AndroidManifest.snippet.xml` (AdMob app id).

---

## iOS (Mac + Xcode only)

```bash
# On a Mac:
npm ci
npm run build
node scripts/prepare-native.mjs
npx cap add ios          # once
npx cap sync ios
npx cap open ios

# Xcode: select team, bundle id com.revoxel.neon
# Product → Archive → TestFlight
```

Merge: `native-templates/ios/Info.plist.snippet.xml`

---

## Why IPA/APK weren’t compiled here

This sandbox is **Linux** without:

- Xcode / iOS Simulator  
- Full Android SDK + emulator  

Capacitor **project files + web bundle are ready**. Your developers open them in Android Studio / Xcode to produce store binaries.

---

## Store checklist (short)

1. Firebase / AdMob / IAP keys in native projects  
2. DEVICE_MON checklist on real devices  
3. Privacy / ATT / Play Data safety  
4. Screenshots + this gameplay video for store preview  

---

## Version

`3.11.2` · build `ios-black-screen` (+ mobile pack)
