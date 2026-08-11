# NEON ECHO — Developer Handoff (FINAL BUILD)

**Version:** 1.1.0 · **Build date:** 2026-08-05 · **Bundle ID:** `com.revoxel.neon`  
**Archives:**
- `artifacts/NEON ECHO-NEON-FINAL-v1.1.0.zip`
- `artifacts/NEON ECHO-NEON-FINAL-v1.1.0.tar.gz`

Complete **web + Capacitor shell** game for your engineering team: deploy, store wrap, production keys.

---

## 1. Product

**One-thumb auto-shoot roguelite** (room-shooter). Solo only — no multiplayer.

### Loop
Title → power cores → combat rooms → **treasure chest open anim** (every 3) → boss (every 5) → **stage clear popup** (no portal run) → next stage.

### Included this build
| Area | Content |
|------|---------|
| Combat | 12 weapons, unique gun art, bullet physics, particle SoA + WASM SIMD |
| Treasure | Chest + coin jar, lid-open animation, supply prizes |
| Stage clear | Modal “Next level” + auto-continue |
| Shop weapons | Tier ladder by cost, icons, ATK/ROF labels |
| Shop skins | **M/F** free · ₿ coins · ◆ gems · $ IAP Apex |
| Meta | Hangar, daily, BP preview, IAP catalog, ads hooks |
| Tech | Firebase analytics, Capacitor, privacy/terms |
| Perf | Spatial hash, particle pool/SIMD, cache arrays |

---

## 2. Quick start

```bash
# Node 22+
npm ci
cp .env.example .env.local   # Firebase / AdMob when ready
npm run dev                  # 0.0.0.0:8080
```

```bash
npm run typecheck
npm run build
npm run ship:check           # if defined
npm run build:native         # Capacitor www
```

---

## 3. Project map

```
src/game/
  engine.ts          FSM + combat
  render.ts          world + chest + hero gun
  weapons.ts         12 weapons + enemy loadouts
  weaponArt.ts       gun silhouettes + shop icons
  skins.ts           M/F skins + lanes
  particleSystem.ts  SoA particles
  wasm/              SIMD integrate kernel
  GameApp.tsx        UI / shop / overlays
src/lib/monetization/  ads, iap, liveops
docs/                  handoff, monetization, store
public/                sprites, props, privacy, wasm
capacitor.config.ts
```

---

## 4. Env keys

| Variable | Purpose |
|----------|---------|
| `VITE_FIREBASE_*` | Analytics |
| `VITE_ADMOB_APP_ID` | AdMob |
| `VITE_ADMOB_REWARDED_UNIT` | Rewarded |
| `VITE_IAP_SANDBOX` | `1` web grants · `0` store-only |

---

## 5. Monetization (skins)

| Lane | Currency | Examples |
|------|----------|----------|
| Free | — | Apex Rookie M/F |
| Soft | ₿ | Scout, Sakura, Gold M/F |
| Hard soft | ◆ | Void Runner M/F |
| Real $ | IAP | Apex Legend M/F + Duo, gem packs |

Full model: `docs/MONETIZATION_MODEL.md`  
IAP SKUs: `src/lib/monetization/iap.ts`  
Skin costs: `src/game/skins.ts` → `SKIN_DEFS.cost`

---

## 6. Native stores

```bash
npm run build:native
npx cap add ios && npx cap add android   # once
npx cap sync
npx cap open ios | android
```

See `docs/store/` if present.

---

## 7. QA smoke (before TestFlight)

- [ ] Privacy → Play → cores → combat  
- [ ] Clear room → double coins → **Continue** → stage+1  
- [ ] Stage 3 treasure → chest open anim → prizes  
- [ ] Shop: buy weapon, equip; skin FREE M/F, coin, gem, $ sandbox  
- [ ] Hangar upgrade  
- [ ] Mobile 390px no overflow  
- [ ] `npm run typecheck` && `npm run build` green  

---

## 8. Still on studio side

- Apple / Google accounts & signing  
- Real AdMob + Firebase projects  
- Store screenshots / trailer  
- UA budget  

---

*NEON ECHO hybridcasual — final handoff package v1.1.0*
