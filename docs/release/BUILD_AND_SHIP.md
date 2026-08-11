# MNEMORA — Build & ship guide

## Requirements

| Target | Need |
|--------|------|
| Web / CI | Node 22+, npm |
| Android | Android Studio, SDK, JDK 17, keystore |
| iOS | macOS, Xcode 15+, Apple Developer account |

## 1. Install

```bash
cd mnemora   # extracted archive root
npm ci
```

## 2. Web production build

```bash
npm run typecheck
npm run build
```

Output: `.vercel/output/static` (and Nitro server bits for Vercel if used).

Static native shell:

```bash
node scripts/prepare-native.mjs
# fills native-www/
```

## 3. Capacitor sync

```bash
npx cap sync
# or: npm run build:native
```

## 4. Android release (AAB)

1. Set `ANDROID_HOME` / `sdk.dir` in `android/local.properties`
2. Create upload keystore; add `android/key.properties` (do not commit secrets)
3. Wire signing in `android/app/build.gradle` if not already
4. Build:

```bash
cd android
./gradlew bundleRelease
# app/build/outputs/bundle/release/app-release.aab
```

5. Play Console → Internal testing → soft country **PH** first  
6. Create IAP products matching `src/lib/monetization/iap.ts`  
7. AdMob app id in manifest (if using ads)

## 5. iOS release (TestFlight)

```bash
npm run build:native
npx cap open ios
```

Xcode: Team, signing, Archive → App Store Connect → TestFlight.

Privacy URL: host `public/privacy.html`  
Support URL: host `public/support.html`

## 6. Environment (production)

```bash
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_APP_ID=...
VITE_FIREBASE_MEASUREMENT_ID=...
```

Never commit secrets. `VITE_SHOW_BUILT_WITH_GROK` must stay unset/false.

## 7. QA checklist

- [ ] Fresh install → privacy → gender → PLAY
- [ ] Stage 1: dash spawns Echo
- [ ] Perfect double-tap once per run
- [ ] Death → one-tap retry
- [ ] Shop cosmetics only (no ATK)
- [ ] Low-end device 30+ FPS target
- [ ] iOS safe areas / Android back

## 8. Store listing

Copy from `store/soft-ph/LISTING_EN.md` and creatives in that folder.
