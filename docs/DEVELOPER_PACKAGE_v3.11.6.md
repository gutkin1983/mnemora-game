# REVOXEL NEON — Developer Package v3.11.6

**Ship date:** 2026-08-07  
**App ID:** `com.revoxel.neon`  
**Product name:** REVOXEL NEON  
**Build tag:** `dev-handoff`  
**QA:** pass (see `docs/QA_REPORT_v3.11.5.json` + retest after 3.11.6)

This package is for **programmers** who will run, extend, and ship iOS/Android store builds.

---

## 1. What this product is

Single-player **top-down auto-shoot roguelite** (Archero-class loop):

1. Home / hangar / shop / battle pass  
2. Run start → **pick start power** (map already visible under draft)  
3. Clear rooms → level-up drafts → portal / next stage  
4. Bosses, treasure chest open, death cam / last stand / gem-ad revive  
5. Meta: coins, gems, skins, weapons, hangar upgrades  

**Stack:** React 19 + TypeScript + Vite + TanStack Start/Router + Tailwind v4 + Canvas 2D game engine + Capacitor 8 (iOS/Android).

**Language UI:** English.

---

## 2. Archive contents (this zip)

| Path | Purpose |
|------|---------|
| `src/` | All application + game source |
| `public/` | Static assets (sprites, manifest) |
| `scripts/` | Build helpers, QA, native prepare |
| `native-templates/` | Info.plist / AndroidManifest snippets |
| `android/` | Capacitor Android project (synced) |
| `native-www/` | Prebuilt web assets for Capacitor |
| `capacitor.config.ts` | Capacitor app id + plugins |
| `package.json` / lock | Dependencies |
| `vite.config.ts`, `tsconfig.json` | Tooling |
| `docs/` | This guide + specialized docs |
| `screenshots/` | QA screenshots |
| `START_HERE.md` | One-page entry for developers |

**Not included (by design):** `node_modules/`, `.vercel/`, large video dumps, local env secrets.

---

## 3. Quick start (web)

```bash
# Node 20+ or 22 recommended
npm ci
npm run dev
# → http://localhost:8080  (must bind 0.0.0.0:8080 in this template)
```

| Script | Meaning |
|--------|---------|
| `npm run dev` | Dev server `0.0.0.0:8080` |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run build` | Production (Vercel/Nitro) + migrate |
| `npm run build:native` | Web build → `native-www` → `cap sync` |
| `npm run cap:android` | Open Android Studio |
| `npm run cap:ios` | Open Xcode (**macOS only**) |

After code changes for native:

```bash
npm run build
node scripts/prepare-native.mjs
npx cap sync
```

---

## 4. iOS (Mac + Xcode)

```bash
npm ci
npm run build
node scripts/prepare-native.mjs
npx cap add ios          # once
npx cap sync ios
npx cap open ios
```

1. Signing team + bundle id `com.revoxel.neon`  
2. Merge `native-templates/ios/Info.plist.snippet.xml` (ATT, AdMob app id, etc.)  
3. Archive → TestFlight  

Full notes: `docs/IOS_ANDROID_LAUNCH.md`, `docs/DEVELOPER_HANDOFF_iOS_Android.md`.

---

## 5. Android (Android Studio)

```bash
npm ci
npm run build
node scripts/prepare-native.mjs
npx cap sync android
npx cap open android
```

1. Merge `native-templates/android/AndroidManifest.snippet.xml`  
2. Run on device / Generate Signed App Bundle  

---

## 6. Code map (where things live)

### Entry / shell

| File | Role |
|------|------|
| `src/routes/__root.tsx` | HTML shell, viewport, `#app` full-screen host |
| `src/routes/index.tsx` | Mounts `GameApp` |
| `src/styles.css` | Design tokens, iOS `100dvh` / fill-available |
| `src/game/GameApp.tsx` | All UI screens + canvas loop + input |
| `src/game/ErrorBoundary.tsx` | Soft crash screen |

### Core game

| File | Role |
|------|------|
| `src/game/engine.ts` | **Main simulation** (phases, combat, stages, death, meta hooks) |
| `src/game/engineMath.ts` | Pure math / walls helpers (split from engine) |
| `src/game/render.ts` | Canvas 2D draw + **Archero framing** |
| `src/game/config.ts` | Balance, `ROOM` size, monetization knobs, version |
| `src/game/meta.ts` | Save/load local meta (skins, weapons, bank) |
| `src/game/abilities.ts` / `progress.ts` | Ability draft / apply |
| `src/game/enemies.ts` / `bosses.ts` | Enemy/boss defs |
| `src/game/scenarios.ts` | Room scenarios / novelty |
| `src/game/juice.ts` | Hitstop, slow-mo, trauma shake |
| `src/game/audio.ts` + `audioBeds.ts` | SFX + looped BGM beds |
| `src/game/shopArt.ts` | Shop card art |
| `src/game/sprites.ts` / `charAtlas.ts` | Sprite keys & atlases |

### Monetization / analytics / native

| File | Role |
|------|------|
| `src/lib/analytics/*` | Firebase + event helpers + UA cohort |
| `src/lib/monetization/*` | Ads / IAP bridges |
| `capacitor.config.ts` | Splash, status bar, schemes |
| `docs/FIREBASE_ANALYTICS.md` | Firebase setup |
| `docs/DEVICE_MON.md` | Real-device mon checklist |

### Game phases (`engine.phase`)

`title` → `pick_start` → `playing` → `levelup` / `clear_offer` / `treasure` / `boss_intro` → `death_cam` / `revive` → `gameover` / `summary`

---

## 7. Recent product fixes (must know)

### v3.11.x framing (Archero balance)

- **Static camera** on room center (map does not pan with hero).  
- **Contain framing** with HUD-safe margins (not cover-crop zoom).  
- Room size **`600×1000`** (`config.ROOM`).  
- Letterbox = **floor/grass color**, not gray/cyan void.  
- **pick_start** builds stage preview map under loadout (no empty gray flash).  

Key code: `render.ts` (`renderGame` camera block), `engine.ts` (`updateCam`, `beginStage({ preview: true })`).

### iOS black screen (v3.11.2)

- Full-viewport `fixed inset-0` + `100dvh`.  
- Canvas loop starts only after `booted`.  
- Boot failsafe + “Tap to continue”.  

### Death pipeline

- Last stand → death cam → gem/ad revive or game over.  
- QA: `engine.qaForceLethal` / `qaForceDeathSkipLastStand` (works outside pure `playing`).  
- Script: `scripts/death-e2e.mjs`.

---

## 8. Balance & content knobs

Edit **`src/game/config.ts`** first:

- `ROOM.width` / `ROOM.height` — arena size  
- `STAGE_RULES` — boss interval, heals, timers  
- `PLAYER_BASE`, `POWER_CAPS`  
- `MONETIZATION` — revive costs, free revives  

Enemy/weapon tables: `enemies.ts`, `bosses.ts`, `meta.ts` (weapons/skins).

---

## 9. QA checklist (minimum before store)

```bash
npm run typecheck
npm run build
node scripts/browser-smoke.mjs http://127.0.0.1:8080/
# optional
node scripts/death-e2e.mjs
```

Manual:

1. Home → Shop → back → PLAY FREE  
2. Loadout on **visible map** (not gray)  
3. Move (stick / WASD), auto-fire, dash, weapon cycle, medkit  
4. Clear room → level-up → continue  
5. Die → last stand / revive / game over  
6. iPhone + iPad + Android phone sizes  
7. No horizontal overflow  

---

## 10. Store readiness (honest)

| Item | Status |
|------|--------|
| Playable web core | ✅ |
| Capacitor Android project | ✅ in package |
| iOS Xcode project | ⚠️ generate on Mac (`cap add ios`) |
| Production AdMob / IAP keys | ⚠️ your accounts |
| Live Firebase project | ⚠️ your config |
| App Store / Play assets | partial docs in `docs/ASO_PACK.md` |
| Network multiplayer | ❌ not in scope |

---

## 11. Security / secrets

Do **not** commit production:

- Firebase private keys  
- Play / App Store connect API keys  
- AdMob publisher secrets beyond public app ids  

Use env / CI secrets. Client-side Firebase web config is public-by-design; protect **server** keys only.

---

## 12. Support contact for this package

Questions for the building agent / design intent:

- Framing: Archero contain + static cam  
- Meta loop: hangar + shop skins/weapons + BP  
- Soft launch gates: `docs/DEVICE_MON.md`, KPI panel in app  

Version string in UI: **v3.11.6** (`config.ts`).
