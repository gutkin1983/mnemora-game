# Phase 0 — Soft-launch GO pack (v2.3.0)

**Build:** `phase-0-soft-launch`  
**Goal:** closed soft launch / TestFlight readiness for hybridcasual bar

## Delivered in code

| # | Item | Status |
|---|------|--------|
| 0.1 | Boss TTK retune + `boss_ttk_sec` analytics | ✅ |
| 0.2 | Revive UI: Free → Watch Ad → End | ✅ |
| 0.3 | Keys / device checklist (ops, not secrets in repo) | ✅ this doc |
| 0.4 | Photo floors quarantined in combat | ✅ |
| 0.5 | FPS gate guidance | ✅ (animPerf + target below) |

## Boss TTK (0.1)

- Overlord stage 5 raw HP ≈ `2200 + 5*120 = 2800`
- `BOSS_GLOBAL.incomingDmgMul = 0.62` → effective bulk higher
- Low-HP (<20%) slight damage open so fights end cleanly
- On kill: `boss_ttk_sec`, `ttk_in_gate`, KPI rolling avg

**Gate:** stage-5 median TTK ∈ **[40, 90]s** (`BOSS_GLOBAL.ttkTargetMin/Max`)

## Revive funnel (0.2)

```
Death
  freeRevivesLeft > 0  → FREE REVIVE
  adRevivesLeft > 0    → ▶ WATCH AD · REVIVE  (showRewardedAd("revive_paid"))
  always               → END RUN
```

- Free: 1/run (`MONETIZATION.freeRevivesPerRun`)
- Ad: 1/run (second life after free used, or instead of free)
- Tracks: `trackRevive`, `trackAd`, `kpiOnAdReward`

## Production keys checklist (0.3)

Do **not** commit secrets. Set before store build:

```bash
# .env / CI
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_APP_ID=
VITE_FIREBASE_MEASUREMENT_ID=
VITE_ADMOB_APP_ID=
VITE_ADMOB_REWARDED_UNIT=
VITE_IAP_SANDBOX=1   # 0 on production store
```

Then:

```bash
npm run typecheck
npm run build
npm run ship:check   # if present
npm run build:native # Capacitor web assets
```

Device proof:

1. Rewarded ad completes → revive works  
2. One sandbox IAP  
3. Firebase events: `boss_kill` with `boss_ttk_sec`, `revive`, ad reward  

## Art quarantine (0.4)

- `getFloorImage()` always `null`
- Combat floors: Path B voxel patterns only
- Photo JPG under `/maps` no longer loaded for combat

## FPS gate (0.5)

| Device class | Target |
|--------------|--------|
| Mid Android (SD 6xx / A-series) | p50 ≥ **55** FPS at boss enrage |
| iPhone SE class | stable 60, no multi-second stalls |

`animPerf` adaptive quality already degrades particles/FX — verify on real devices.

## Soft-launch GO / NO-GO

| Check | GO |
|-------|-----|
| typecheck + build | pass |
| boss_ttk median in gate | yes |
| ad revive on device | yes |
| Firebase funnel live | yes |
| combat art Path B only | yes |
| mid-device FPS | ≥55 p50 |

If any **NO** → closed beta only, not open soft countries.

## Next: Phase 1

Sample audio · BP honesty · shop=combat art · FTUE to boss · +chapter/boss
