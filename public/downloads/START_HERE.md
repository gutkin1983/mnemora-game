# REVOXEL NEON — START HERE (for developers)

**Version:** 3.11.6 · **Build:** dev-handoff  

## 60-second start

```bash
npm ci
npm run dev
# open http://localhost:8080
```

Play: **PLAY FREE** → pick power → move with stick / WASD.

## Full documentation

| Doc | When to open |
|-----|----------------|
| [`docs/DEVELOPER_PACKAGE_v3.11.6.md`](docs/DEVELOPER_PACKAGE_v3.11.6.md) | **Main handoff** — code map, iOS/Android, QA |
| [`docs/IOS_ANDROID_LAUNCH.md`](docs/IOS_ANDROID_LAUNCH.md) | Store / Capacitor launch |
| [`docs/DEVELOPER_HANDOFF_iOS_Android.md`](docs/DEVELOPER_HANDOFF_iOS_Android.md) | Native platform notes |
| [`docs/FIREBASE_ANALYTICS.md`](docs/FIREBASE_ANALYTICS.md) | Analytics |
| [`docs/DEVICE_MON.md`](docs/DEVICE_MON.md) | Device monetization proof |
| [`docs/BUILD_INSTRUCTIONS.md`](docs/BUILD_INSTRUCTIONS.md) | Build variants |

## Native

```bash
# After any game change:
npm run build && node scripts/prepare-native.mjs && npx cap sync

# Android
npx cap open android

# iOS (Mac only)
npx cap add ios && npx cap sync ios && npx cap open ios
```

App id: **`com.revoxel.neon`**

## Code entry points

- UI: `src/game/GameApp.tsx`  
- Simulation: `src/game/engine.ts`  
- Draw / camera: `src/game/render.ts`  
- Balance: `src/game/config.ts`  

## QA baseline

```bash
npm run typecheck && npm run build
```

Last automated pass: home / shop / pick_start map / static camera / combat / no console errors.
