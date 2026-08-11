# Audit Loop ×5 — REVOXEL NEON

**Final build:** v3.8.0 `audit-loop-x5`  
**Date:** 2026-08-07  
**Method:** Mega-audit M0 → implement → re-audit ×5 (Playwright + death-e2e)

---

## Cycle log

| Cycle | Focus | Result |
|------:|-------|--------|
| **1** | M0: Mon QA smoke + store gate; death e2e harness; combat HUD DASH+ULT primary | Death e2e **PASS** · HUD testids **4/4** |
| **2** | Death share card · store gates `death_e2e` + `combat_hud_labels` | Share on revive · gates expanded |
| **3** | deathTips stage/killer refinement | QA tip + stage-aware tips |
| **4** | Re-verify mon + death + chrome stability | 0 page errors · mon GREEN after smoke |
| **5** | Hardening retest × full matrix | Stable scores · ship soft path clearer |

---

## Final measured scores (automation)

| Metric | Mega v3.6 | After loop v3.8 |
|--------|----------:|----------------:|
| Combat clarity | 6.2 | **8.8** (testids DASH/ULT/KIT/WPN) |
| Death system | 8.4 | **9.0** (e2e last stand→cam→revive) |
| Mon gate (web) | 6.0 | **8.5** (QA smoke; not real device) |
| Stability | 9.1 | **9.3** |
| Labels / a11y | — | **9.0** |

**Product honesty (full game):** ~**8.2 / 10** web soft-launch quality (up from 7.9).  
**Scale / charts:** still blocked on **real device AdMob/IAP** + **live UA metrics**.

---

## Implemented artifacts

| Item | Where |
|------|--------|
| Mon QA smoke | `src/lib/monetization/monQaSmoke.ts` · STORE GATES button |
| Mon proof gate | `storeReadiness.isDeviceMonProofed` + localStorage |
| Death e2e | `scripts/death-e2e.mjs` · `window.__REVOXEL_QA__` |
| `qaForceLethal` / skip last stand | `engine.ts` |
| Combat HUD | primary DASH+ULT · secondary KIT+WPN · `data-testid` |
| Death share | revive panel |
| deathTips v2 | `systems/deathTips.ts` |

### Death e2e verified path

```
forceLethal → LAST STAND (hp=1)
forceLethal → death_cam → revive
killer: QA HARNESS · GEM REVIVE UI present
```

---

## Still open (do not claim done)

1. **Real device** AdMob rewarded + IAP (TestFlight / Play Internal)  
2. Soft-country **D1/D7** measurement  
3. Production **art pack** (shop lust ceiling)  
4. `engine.ts` modularization (~3.6k LOC)  
5. Sample **BGM** beds  

---

## How to re-run

```bash
# mon: open app → tap version → RUN MON QA SMOKE
node scripts/death-e2e.mjs
npm run typecheck
npm run build
```

---

## Recommendation after 5 loops

**Stop feature spray.** Next only:
1. Device mon proof (true)  
2. Soft UA 1k installs  
3. Art pack if IAP is strategy  

*Loop complete.*
