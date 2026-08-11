# Capacitor integration — REVOXEL NEON

## Stack

| Package | Role |
|---------|------|
| `@capacitor/core` + `cli` | Bridge |
| `@capacitor/ios` / `@capacitor/android` | Platforms |
| `@capacitor/app` | Lifecycle, back button |
| `@capacitor/status-bar` | Dark status bar |
| `@capacitor/splash-screen` | Launch splash |
| `@capacitor/haptics` | Impact feedback |
| `@capacitor-community/admob` | Rewarded ads |
| `@capgo/native-purchases` | StoreKit / Play Billing |

App id: **`com.revoxel.neon`**  
Web dir: **`native-www`** (filled by `scripts/prepare-native.mjs`)

## Code map

```
src/lib/native/
  capacitor.ts   — bootstrap, platform, haptics
  admob.ts       — rewarded video
  iap.ts         — purchases + restore
  index.ts

src/lib/monetization/
  ads.ts         — showRewardedAd() → native first
  iap.ts         — purchaseProduct() → native first
  nativeBridge.ts — monReadinessLine()
```

## One-time machine setup

```bash
# 1) Env
cp .env.example .env.production
# fill VITE_FIREBASE_* and VITE_ADMOB_*

# 2) Web build → Capacitor assets
npm run build:native

# 3) Add platforms (once per machine)
npx cap add ios
npx cap add android

# 4) Sync plugins into native projects
npx cap sync

# 5) Open IDE
npm run cap:ios
# or
npm run cap:android
```

## iOS AdMob

1. In [AdMob console](https://apps.admob.com) create iOS app + rewarded unit.
2. `ios/App/App/Info.plist`:

```xml
<key>GADApplicationIdentifier</key>
<string>ca-app-pub-XXXX~YYYY</string>
<key>SKAdNetworkItems</key>
<!-- standard Google SKAdNetwork list -->
<key>NSUserTrackingUsageDescription</key>
<string>This identifier will be used to deliver personalized ads to you.</string>
```

3. Set `VITE_ADMOB_APP_ID` / `VITE_ADMOB_REWARDED_UNIT` for the web build that is packaged.

## Android AdMob

`android/app/src/main/AndroidManifest.xml` inside `<application>`:

```xml
<meta-data
  android:name="com.google.android.gms.ads.APPLICATION_ID"
  android:value="ca-app-pub-XXXX~YYYY"/>
```

## IAP product IDs

Map in `src/lib/monetization/iap.ts` (`storeSkuIos` / `storeSkuAndroid`).  
Create matching products in App Store Connect + Google Play Console.

## Scripts

| Script | Action |
|--------|--------|
| `npm run build:native` | `vite build` → `prepare-native` → `cap sync` |
| `npm run cap:sync` | prepare-native + cap sync |
| `npm run cap:ios` | open Xcode |
| `npm run cap:android` | open Android Studio |
| `npm run check:release` | fail if Firebase/AdMob env missing |

## Runtime bootstrap

`bootstrapCapacitor()` runs on client app start (see `src/lib/native/bootstrap.ts`).  
It configures status bar, splash hide, back button, and pre-inits AdMob/IAP on native.

## Dev vs prod

| | Web preview | Native DEV | Store release |
|--|-------------|------------|---------------|
| Ads | Timed preview | Test units if env empty | Real units |
| IAP | Sandbox grant if `VITE_IAP_SANDBOX=1` | Store sandbox | Real billing |
| Firebase | Optional warn | Optional | **Required** (`check:release`) |

## Verify

```bash
npm run typecheck
npm run check:release:warn
npm run build:native
# on device: home footer "Mon · IOS/ANDROID …"
```
