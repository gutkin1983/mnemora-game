# REVOXEL NEON — Plan: from soft_launch_candidate → Store Hit

**Target:** chart-viable hybridcasual soft launch → paid UA scale  
**Current (honest):** ~6.9/10 product · soft_launch_candidate · demo-quality video works  
**Definition of “store hit” (this plan):** D1≥40%, D7≥15%, crash-free≥99.5%, ARPDAU path proven, creative that converts — not “$1M/mo on day 1”.

---

## North-star metrics

| KPI | Soft-launch gate | Scale UA gate |
|-----|-----------------:|--------------:|
| D1 retention | ≥38% | ≥42% |
| D7 retention | ≥14% | ≥18% |
| Session length | 4–8 min | 5–10 min |
| Stage-1 clear | ≥70% | ≥75% |
| Boss S1 reach | ≥35% | ≥40% |
| Crash-free sessions | ≥99% | ≥99.5% |
| CPI (soft geo) | measure | scale if ROAS≥1 @ D7 |

---

## Phases (overview)

| Phase | Name | Duration | Outcome |
|-------|------|----------|---------|
| **SH-0** | Hygiene & honesty | 2–3 days | No ship blockers, empty bugs, keys, privacy |
| **SH-1** | First-session hit | 1 week | FTUE → boss → “want run 2” |
| **SH-2** | Feel & juice | 1 week | Combat/readability = mid-chart |
| **SH-3** | Content cadence | 2 weeks | D7–D14 not empty |
| **SH-4** | Mon & liveops | 1–2 weeks | Device AdMob/IAP green |
| **SH-5** | ASO + soft UA | 2 weeks | 1–3k installs, real cohort |
| **SH-6** | Scale or kill | ongoing | Chart push only if gates pass |

---

## SH-0 — Hygiene (must before any store)

1. Empty `img src` / console zero on home  
2. `VITE_IAP_SANDBOX=0` for store builds  
3. Privacy / ATT / AdMob IDs in native projects  
4. Crash logging (Sentry or Firebase Crashlytics)  
5. shipTier only advances when mon checklist green  

**Code in this sprint:** readiness module + version bump + rate/prompt hooks.

---

## SH-1 — First-session hit (D1)

| # | Work | Why |
|---|------|-----|
| 1 | Stronger FTUE rewards after first boss | “I got something” |
| 2 | Boss intro cinematic (name + stinger + danger) | Climax memory |
| 3 | Stage clear fanfare + grade share card | Endorphin |
| 4 | Soft rate prompt after stage 5 (once) | Store ratings |
| 5 | Return hook copy on home (“Streak / boss ready”) | D1 open |
| 6 | Death revive clarity (free once highlighted) | Reduce rage-quit |

**Implemented in code this turn** (see § Implemented).

---

## SH-2 — Feel & juice

1. Kill feedback: hitstop + particles already — tune elite/boss  
2. Low-HP vignette + heartbeat SFX  
3. Enemy telegraph red flash 0.3s  
4. Ability icons (done) + draft rarity readability  
5. 3 BGM sample beds (or keep enhanced synth + real stingers)  
6. Prop craft pass (meadow denser — partial)  

---

## SH-3 — Content for D7–D14

1. Magma Duke + scenarios (done)  
2. Weekly mutator that changes combat rules  
3. Login calendar 7/14  
4. One new boss or chapter skin every 2 weeks  
5. Rogue merchant/shrine (done hooks)  

---

## SH-4 — Monetization proof

1. Device rewarded revive + double coins  
2. One IAP SKU green (remove ads or starter)  
3. No forced interstitial before stage 3  
4. Soft offer after death only  
5. Featured skin stage (done) → conversion events  

---

## SH-5 — ASO + soft UA

1. Icon: dual pilots or silhouette combat  
2. 5 screenshots (home, combat, draft, boss, shop)  
3. 15–20s trailer: combat → boss → clear (not shop tour)  
4. Soft countries 1k installs  
5. Kill UA if D1<32%  

---

## SH-6 — Scale decision

```
IF D1≥40 AND D7≥15 AND mon_device_ok AND crash≥99.5
  → paid UA scale + creative iteration
ELSE
  → stay soft / fix SH-1–SH-2
```

---

## Implemented in this codebase turn (SH-0/SH-1 package)

| Item | Location |
|------|----------|
| Store readiness module | `src/game/storeReadiness.ts` |
| Version 3.0.0 store-hit sprint | `config.ts` |
| First-boss FTUE bonus | `engine.ts` |
| Low-HP vignette | `GameApp.tsx` + CSS |
| Rate-us soft prompt | `GameApp.tsx` + meta flag |
| Home return hooks (streak/boss) | `GameApp.tsx` |
| Clear fanfare juice | `GameApp` clear UI |
| Boss intro intensity | `GameApp` boss_intro |
| Revive free highlight | revive panel |
| STORE_HIT_PLAN.md | this file |

---

## Team RACI (for your developers)

| Role | Owns |
|------|------|
| Client TS | SH-1/2 juice, FTUE, UI |
| Native | AdMob/IAP/Crashlytics device |
| Liveops | weekly mod, calendar |
| UA/ASO | creatives, 1k soft |
| Product | GO/NO-GO on SH-6 |

---

## 30-day calendar (recommended)

| Week | Focus |
|------|--------|
| W1 | SH-0 + SH-1 ship to TestFlight/Internal |
| W2 | SH-2 feel + Crashlytics |
| W3 | SH-4 mon device + soft geo open |
| W4 | SH-5 1k + measure → SH-6 decision |

---

*Plan is product-real: store hit = proven retention + mon + creatives, not one more feature dump.*

---

## Status after v3.0.0 implementation (this session)

| Phase | Status |
|-------|--------|
| SH-0 hygiene design | **Live** (gates module; device mon still red) |
| SH-1 first-session hit | **Live** (first boss gems, rate prompt, vignette, revive, hooks, boss banner) |
| SH-2–SH-6 | **Planned** — team executes on device / UA |

**Version:** 3.0.0 `store-hit-sh1` · shipTier `store_hit_sprint`
