# Build & run instructions — REVOXEL NEON v3.11.6

## Requirements

- **Node.js** 20+ or 22 LTS  
- **npm** 10+  
- Optional: Android Studio (Android), Xcode 15+ on macOS (iOS)  

## Install

```bash
cd REVOXEL-NEON-v3.11.6   # extracted zip root
npm ci
```

If `npm ci` fails, use `npm install`.

## Web (primary development)

```bash
npm run dev
```

- Host: `0.0.0.0`  
- Port: **8080**  
- URL: `http://localhost:8080`  

### Production web build

```bash
npm run typecheck
npm run build
# static output under .vercel/output/static (also copied to native-www by prepare-native)
```

Preview production locally (if configured):

```bash
npx vite preview --host 0.0.0.0 --port 8080
```

## Capacitor native

```bash
npm run build
node scripts/prepare-native.mjs
npx cap sync
```

### Android

```bash
npx cap open android
# Android Studio → Run or Build → Generate Signed Bundle / APK
```

### iOS

```bash
# macOS only
npx cap add ios    # first time
npx cap sync ios
npx cap open ios
# Xcode → Signing → Archive → TestFlight
```

## Useful scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Dev server |
| `npm run build` | Production build |
| `npm run typecheck` | TypeScript check |
| `npm run build:native` | Build + prepare + cap sync |
| `node scripts/browser-smoke.mjs http://127.0.0.1:8080/` | Smoke screenshot |
| `node scripts/death-e2e.mjs` | Death pipeline harness |

## Environment

| Variable | Purpose |
|----------|---------|
| `DATABASE_URL` | Optional Postgres; without it PGLite/local path is used |
| `VITE_DEVICE_MON_PROOF` | Soft-launch mon gate override (`1`) |
| Firebase web keys | Via your Firebase project config in analytics module |

No secrets are required to **play the local build**.

## Troubleshooting

| Symptom | Fix |
|---------|-----|
| Black screen on iOS | Hard refresh; ensure v3.11.2+ shell (`fixed` + `100dvh`) |
| Gray flash before map | Need v3.11.3+ stage preview on `pick_start` |
| Map pans / blue edges | Need v3.11.4+ static cam + Archero framing |
| `cap sync` missing web | Run `prepare-native.mjs` after `npm run build` |
| Type errors | `npm run typecheck` and fix before ship |

## Version

Confirm in-game / `src/game/config.ts`: **3.11.6** · `dev-handoff`.
