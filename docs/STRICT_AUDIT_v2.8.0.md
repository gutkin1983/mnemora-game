# REVOXEL NEON — Strict Independent Audit v2.8.0

**Build:** `2.8.0` · `p0-graphics-ui`  
**Date:** 2026-08-06  
**Method:** live browser QA (Playwright), screenshot review, code architecture review, prior persona/retention/graphics audits delta  
**Benchmarks:** Archero 2 / Survivor.io / Habby hybridcasual soft-launch bar  
**Evidence:** `screenshots/audit-strict/` · typecheck **pass** · runtime console: empty `img src=""` (2×)

---

## 0. Executive verdict

| Gate | Ready? | Estimate |
|------|--------|----------|
| Investor / closed demo | **YES** | **88%** |
| Web soft launch (soft countries) | **Conditional** | **68%** |
| App Store / Play soft launch | **NO** | **48%** |
| Paid UA / chart attempt | **NO** | **28%** |
| **Overall product readiness** | **NOT store-GO** | **~62%** |

**Honest one-liner:**  
> Strong hybridcasual **prototype with real loop, meta, mon hooks, and improving UX** — still **not chart-level**. Architecture and systems thinking beat typical clones; **content depth, audio production, prop craft, native mon proof, and endgame cadence** remain the ceiling.

**Delta since v2.2 audit (~55%):**  
+ Home hierarchy / dual pilots / warm UI grade / female silhouette / KPI+D7 hooks / revive mon / title expressiveness.  
Still weak: god-object engine, synth audio, prop quality, shop desire, production keys.

---

## 1. Scorecard (12 blocks)

| # | Block | Score | Soft-launch bar | Gap |
|---|--------|------:|----------------:|-----|
| 1 | Core combat loop | **7.5** | 8.0 | Room drama / telegraph polish |
| 2 | Enemies / AI / bosses | **7.2** | 8.0 | Boss signature + variety week-2 |
| 3 | Meta progression | **6.8** | 7.5 | Hangar fantasy + week goals |
| 4 | Monetization | **6.0** | 7.5 | Device AdMob/IAP unproven |
| 5 | Retention / liveops | **6.9** | 7.5 | Content drops ≠ labels |
| 6 | Visual / art | **6.9** | 8.0 | Props/buildings; combat density |
| 7 | Audio | **5.5** | 7.5 | Sample BGM still synth-led |
| 8 | Performance | **8.2** | 7.5 | Keep — best block |
| 9 | UX / UI | **7.1** | 7.5 | Empty src bug; ops discoverability |
| 10 | Store / build pipeline | **5.8** | 8.0 | Keys, ASO, store screenshots |
| 11 | Content depth | **6.2** | 7.5 | Endgame vacuum after chapter loop |
| 12 | Fairness / balance | **7.0** | 7.5 | TTK needs live cohort proof |
| | **Weighted overall** | **~6.9** | **≥7.5** | **−0.6 to soft-launch** |

Previous overall ~6.4 → **~6.9** (P0–P2 UX + graphics + retention hooks).

---

## 2. What is working (do not break)

| Strength | Evidence |
|----------|----------|
| One-thumb auto-shoot + draft | Loadout orbs, combat HUD, free play |
| Room cadence boss-every-5 | Config + SESSION/boss chips |
| Dual gender on title (same atlas) | Home duo male/female Path B |
| Warm UI grade + title system | Path B tokens, animated titles |
| D7 hooks (streak 3/7, hangar CTA) | Collapsed ops + claimDaily |
| Local KPI funnel | KPI (dev) + Firebase events |
| Revive free + ad path | Engine + mon bridge |
| Typecheck green | `tsc --noEmit` 0 |
| Performance architecture | Spatial hash, quality tiers, SoA particles |

---

## 3. Severity rollup

| ID | Sev | Area | Finding |
|----|-----|------|---------|
| **BUG-1** | **P0** | UI | Empty `src=""` on home house/tree until atlas loads → browser may re-fetch document; console spam |
| **S1** | **P0** | Store | Firebase / AdMob / IAP production keys & store products **unproven on device** |
| **A1** | **P1** | Audio | Synth/procedural dominant — reads as web demo vs chart apps |
| **C1** | **P1** | Code | `engine.ts` ~3.1k + `GameApp` ~2.5k god-objects — ship velocity risk |
| **V1** | **P1** | Art | Prop/building craft still below character quality |
| **R1** | **P1** | Content | 4-boss / chapter recycle → D14 vacuum |
| **M1** | **P1** | Mon | Shop desire art improved but still not “whale want” |
| **U1** | **P2** | UX | Ops collapsed helps title; Goals may be under-discovered |
| **B1** | **P2** | Balance | Boss TTK formulas designed, not live-measured |
| **P1** | **P2** | Push | No re-engagement push proven (D1 lever missing) |

---

## 4. Block deep-dives

### 4.1 Core combat — 7.5
**Good:** Move + auto-fire; draft cores; weapon swap / med / dash; combo juice; cover/pierce history.  
**Gap:** Room telegraphs and “clutch almost-dead” still thinner than Archero 2.  
**Improve:**
1. Red windups 0.25–0.4s on elite/boss shots  
2. One “safe pocket” visual per room type  
3. Extract bullet/AI update from engine into systems (already partial)

### 4.2 Enemies / bosses — 7.2
**Good:** Multi kinds, AI roles, boss phases, Storm King summon lineage, TTK analytics.  
**Gap:** Shared boss skeleton; mid-run enemy recolors feel same family.  
**Improve:**
1. One unique mechanic per boss (already started — finish 4 signatures)  
2. Stage-band enemy kits with weapon silhouettes always on  
3. Elite modifier cards (shield / haste / split) every 4 stages

### 4.3 Meta — 6.8
**Good:** Hangar ranks, BP, skins, weapons, daily streak chests, tomorrow power.  
**Gap:** Hangar is spreadsheet; BP rewards must always feel granted.  
**Improve:**
1. Hangar pilot preview + stat bars (graphics audit S3)  
2. “Next unlock in 1 run” home line when ops closed  
3. BP free track audit script (automated grant test)

### 4.4 Monetization — 6.0
**Good:** Soft mon model, ads/IAP bridges, remove-ads, revive ad, double coins.  
**Gap:** Web sandbox ≠ store revenue; no proven ARPDAU.  
**Improve:**
1. Device soft-country checklist execution (AdMob + 1 IAP SKU)  
2. Offer timing: death revive only (done) — add **home starter pack** once  
3. Skin featured → gem/IAP conversion funnel event

### 4.5 Retention / liveops — 6.9
**Good:** FTUE, D7 path, weekly MOD, chapter/quick, KPI dashboard, modeled retention doc.  
**Gap:** Season = labels; push missing; modeled D1~34% / D7~12% under targets.  
**Improve:**
1. Push templates (daily / boss / streak break)  
2. Day-3/7 chests already — add **login calendar 14-day**  
3. One real content drop / 2 weeks (scenario pack or boss)

### 4.6 Visual / art — 6.9
**Good:** Path B bible; dual title pilots; female proportions; shop stage; warm UI; title animations.  
**Gap:** Houses/trees side props still empty-src risk; buildings Lego-tier vs hero; shop icons honest not premium.  
**Improve:**
1. **P0:** never render `<img src="">` — conditional render only  
2. Prop atlas density pass (house windows, roof overhang)  
3. Featured skin full-body combat pose (not bust only)

### 4.7 Audio — 5.5
**Good:** SFX coverage, sample bank scaffold, combat feedback.  
**Gap:** Chart players expect music beds + layer stems.  
**Improve:**
1. 3 looped BGM (title / combat / boss) as real samples  
2. Boss phase stinger  
3. UI confirm layered click set

### 4.8 Performance — 8.2
**Best block.** Adaptive quality, spatial hash, particle caps.  
**Watch:** dual title anim + cache; keep frame cache per walk frame (done).

### 4.9 UX / UI — 7.1
**Good:** PLAY first; Goals collapsed; dual pilots; expressive titles; simple HUD path.  
**Gap:** Empty src; Goals may hide mon too well; legal/KPI only for devs.  
**Improve:**
1. Fix empty src  
2. Soft pulse on “Goals & rewards” if daily claimable  
3. First-session coach: “open Goals for daily” once

### 4.10 Store pipeline — 5.8
**Good:** Vite+Nitro vercel path, Capacitor hooks, docs.  
**Gap:** shipTier `store_ready` is **over-labeled** vs reality.  
**Improve:**
1. Rename shipTier to `soft_launch_candidate` until device mon green  
2. ASO pack: icon + 5 screenshots from dual-hero home + combat  
3. Privacy/ATT copy final

### 4.11 Content depth — 6.2
**Good:** Scenarios, chapter hub, weapons ~13, skins ~18, abilities pool.  
**Gap:** After first week loop is predictable.  
**Improve:**
1. +1 boss +1 biome kit  
2. Rogue events (merchant / shrine / elite challenge)  
3. Weekly mutator that changes **combat rules** not only coins

### 4.12 Fairness / balance — 7.0
**Good:** Soft power caps, pity draft, boss HP scale, incomingDmgMul 0.62.  
**Gap:** Live TTK distribution unknown.  
**Improve:**
1. Soft-launch: assert median boss TTK 40–90s from `boss_ttk_sec`  
2. Stage-1 clear p50 ≤ 90s (already design intent)

---

## 5. Live QA snapshot (this audit)

| Check | Result |
|-------|--------|
| Typecheck | **PASS** |
| Home dual pilots same style | **PASS** (visual) |
| PLAY hierarchy | **PASS** |
| Loadout → combat | **PASS** |
| Console errors | **2** empty `src` warnings |
| Hard crash | **None** |

---

## 6. Priority roadmap (proposals only — not implemented this doc)

### P0 (this week) — must-fix
| # | Proposal | Owner lens | Est. impact |
|---|----------|------------|-------------|
| 1 | **Fix empty home prop `src`** (conditional render) | Bug | Stability / console |
| 2 | **Device mon proof checklist** (1 ad + 1 IAP or honest demo flag) | Store | Soft-launch honesty |
| 3 | **Rename shipTier** until keys green | Product | Trust |
| 4 | **Soft pulse “Goals” when daily ready** | UX/D7 | Claim rate |

### P1 (2 weeks) — soft-launch quality
| # | Proposal | Impact |
|---|----------|--------|
| 5 | 3 sample BGM loops | Perceived quality |
| 6 | Prop/building craft pass | Visual cohesion |
| 7 | Hangar pilot preview | Meta fantasy |
| 8 | Boss signature finish + elite modifiers | Combat depth |
| 9 | Extract 2 systems from engine.ts | Velocity |
| 10 | Push re-engagement (native) | D1 +3–6pp |

### P2 (month) — chart approach
| # | Proposal | Impact |
|---|----------|--------|
| 11 | New boss + scenario pack | D14 |
| 12 | Rogue room events | Session variety |
| 13 | ASO + soft-country UA test 1k installs | Real D1/D7 |
| 14 | Ability icon atlas | Draft readability |

---

## 7. Metrics gates (unchanged targets)

| KPI | Target | Model now | Gate |
|-----|-------:|----------:|------|
| D1 | ≥40% | ~34–38% | Conditional |
| D7 | ≥15% | ~12–15% | Conditional |
| Boss reach S1 | ≥35% | design OK | Measure |
| Session min | 3–8 | 4–6 | OK |
| Crash-free | ≥99% | unknown device | Block store |

**Do not scale paid UA** until 1k soft installs with D1≥38% and D7≥14%.

---

## 8. Score trajectory

```
v2.2 strict   ████████░░░░  ~6.4
v2.8 strict   █████████░░░  ~6.9
Soft-launch   ██████████░░  7.5  ← need P0+P1
Chart attempt ████████████  8.0+ ← content + mon + UA
```

---

## 9. Independent recommendations (top 5 if only five)

1. **Fix empty img src + prop load** — professional hygiene  
2. **Prove or demote “store_ready”** — honesty for stakeholders  
3. **Real BGM samples** — biggest “feels cheap” lever left  
4. **Prop craft + hangar fantasy** — close art cohesion gap  
5. **Soft launch 1k + measure** — stop guessing D1/D7  

---

## 10. Final statement

REVOXEL NEON is a **credible Archero-class hybridcasual foundation** with **above-average systems design** and **recent UX/graphics gains** (dual pilots, home hierarchy, D7 hooks, KPI).  

It is **not** yet a top-chart app: missing **production audio**, **content cadence**, **device mon proof**, and **cohort validation**.  

Treat next sprint as **“soft-launch hygiene + feel”**, not feature sprawl.

---

*Audit authored as independent review of build 2.8.0; not a marketing doc.*
