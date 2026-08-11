# Phase A External — Ship Status

**Date:** 2026-08-09  
**Build:** production + Capacitor sync for MNEMORA

## Completed in this environment

| Step | Status | Evidence |
|------|--------|----------|
| `npm run typecheck` | ✅ | pass |
| `npm run build` | ✅ | `.vercel/output/static` |
| `prepare-native` | ✅ | `native-www` from static |
| `npx cap sync` | ✅ | android + ios web assets copied |
| Capacitor plugins | ✅ | AdMob, App, Haptics, Splash, StatusBar, Native Purchases |
| Soft PH listing pack | ✅ | `store/soft-ph/` |
| App display name | ✅ | MNEMORA in capacitor.config |
| Android **APK assemble** | ❌ | No `ANDROID_HOME` / SDK in sandbox |
| iOS **Archive / TestFlight** | ❌ | Needs macOS + Xcode + Apple Developer |
| Play / App Store **submit** | ❌ | Human + accounts |

## Developer next (on local machine)

### Android
```bash
# set SDK
export ANDROID_HOME=...
cd android && ./gradlew assembleRelease   # or Android Studio
# Play Console → Internal testing → PH track
```

### iOS
```bash
npx cap open ios
# Xcode → Archive → TestFlight
# App Store Connect → soft country PH
```

### Soft PH
1. Upload listing from `store/soft-ph/LISTING_EN.md`
2. Screens: hero-duo, echo-combat, video 24s
3. SKUs from `IAP_SKUS.md` (fair only)
4. Privacy/support URLs required before public

## Soft PH checklist
- [ ] Privacy policy URL live
- [ ] Support URL live
- [ ] Age rating questionnaire
- [ ] PH availability
- [ ] Internal testers 5–20
- [ ] Firebase prod + Crashlytics
- [ ] AdMob app id in manifest/plist
