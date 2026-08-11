# REVOXEL NEON — Strict Independent Audit

**Build:** v2.2.0 · `art-path-b-s6` · bundle `com.revoxel.neon`  
**Date:** 2026-08-06  
**Benchmark:** Archero 2 / Survivor.io / hybridcasual chart bar  
**Method:** code review of engine, combat, meta, mon, art Path B, native, liveops + market comparison

---

## Executive verdict

| Gate | Ready? | Estimate |
|------|--------|----------|
| Investor / closed demo | **YES** | **85%** |
| Web soft launch (soft countries) | **Conditional** | **62%** |
| App Store / Play soft launch | **NO** | **42%** |
| Paid UA / chart attempt | **NO** | **25%** |
| **Overall product readiness** | **NOT store-GO** | **~55%** |

Internal `SHIP_READINESS.md` “all YES” means **pipeline exists**, not **market competitiveness**.  
This is a **strong hybridcasual prototype with real systems** — not yet chart-level.

**Honest one-liner:** architecture and systems thinking are above typical clones; climax feel, content breadth, audio, shop conversion art, and mon funnel completeness are below Archero 2 / Survivor.io soft-launch bar.

---

## Scorecard (12 blocks)

| # | Block | Score | Ceiling gap |
|---|--------|------:|-------------|
| 1 | Core combat loop | **7.2** | Room drama / skill expression |
| 2 | Enemies / AI / bosses | **7.0** | Boss climax length + signatures |
| 3 | Meta progression | **6.4** | Week-2 goals / BP honesty |
| 4 | Monetization | **5.8** | Ad revive + proven store SKUs |
| 5 | Retention / liveops | **6.5** | Season = content, not labels |
| 6 | Visual / Path B art | **6.8** | Dual art languages |
| 7 | Audio | **5.4** | Sample BGM required |
| 8 | Performance | **8.1** | Best block — keep |
| 9 | UX / UI | **6.6** | FTUE + mon sheets |
| 10 | Store / build | **5.5** (web 7.0) | Keys + device proof |
| 11 | Content depth | **6.0** | Endgame vacuum |
| 12 | Fairness / balance | **6.9** | Boss TTK mismatch |
| | **Weighted overall** | **~6.4** | Target soft-launch ≥7.5 |

---

## Severity rollup (must-fix first)

| ID | Sev | Area | Finding |
|----|-----|------|---------|
| **B1** | **P0** | Balance | Boss TTK far below stated 50–80s; first climax feels like fat elite |
| **M1** | **P0** | Mon | No rewarded-ad revive in UI despite backend support |
| **S1** | **P0** | Store | Firebase / AdMob / IAP production keys & store products unproven |
| C1 | P1 | Combat | `engine.ts` ~3k lines god-object — ship velocity risk |
| A1 | P1 | Art | Photo floors + shop AI art break Path B cohesion |
| R1 | P1 | Audio | Synth-only BGM reads as web demo vs chart apps |
| P1 | P1 | Meta | BP `medkits` / skin rewards not fully granted |
| L1 | P1 | Liveops | Seasons are labels, not content drops |
| U1 | P2 | UX | FTUE too thin for D1 ≥40% ambition |
| D1 | P2 | Depth | 4 bosses / 4 chapters recycle by week 2 |

---

## Block deep-dives

### 1. Core combat — 7.2/10
**Good:** Move + auto-fire; aggressive `PLAYER_BASE` (3.4 APS); room FSM; priority aim; juice (hitstop/trauma/combo).  
**Gap vs Archero 2:** telegraphed danger, room choreography, “clutch almost-dead” pacing.  
**Fixes:**  
1. P1 telegraphed windups (0.25–0.4s red) on high-dmg shots  
2. P1 extract combat systems out of engine  
3. P2 re-target / aim stickiness tuning  

### 2. Enemies / bosses — 7.0/10
**Good:** 15 kinds, role AI (kite/cover/lob), 4 bosses with phase graphs.  
**Gap:** shared boss skeleton; HP math ≠ design comments.  
**Fixes:**  
1. **P0** retune boss HP for pure TTK ≥35–45s stage 5 mid-build  
2. P1 one non-pattern signature mechanic per boss  
3. P2 5th–6th boss after stage 20  

### 3. Meta — 6.4/10
**Good:** hangar + `POWER_CAPS`, weapons, M/F skins, EVOs, chapter hub, draft pity.  
**Gap:** BP incomplete grants; shallow mid-term goals.  
**Fixes:** wire BP inventory; weapon star upgrades (capped); chapter forks.  

### 4. Monetization — 5.8/10
**Good:** no energy wall, cosmetics-only skins, IAP catalog, AdMob bridge.  
**Gap:** revive UI Free|End only — **highest intent moment unused**.  
**Fixes:**  
1. **P0** Free → Watch Ad → End revive  
2. P1 starter pack offer after stage ≥3  
3. P1 shop art = combat silhouette  

### 5. Retention — 6.5/10
**Good:** daily, challenges, weekly bias in combat, FTUE steps, KPI pulse.  
**Gap:** localStorage liveops; seasons don’t ship content; FTUE not “reach boss” funnel.  

### 6. Art Path B — 6.8/10
**Good:** art bible, char/prop atlas, cover, postFX, title atlas.  
**Gap:** photo JPG floors + AI shop still coexist with voxel combat.  

### 7. Audio — 5.4/10
**Good:** buses, ducking, adaptive modes.  
**Gap:** zero sample library — chart liability.  

### 8. Performance — 8.1/10
**Best block.** Spatial hash SoA, particle caps, adaptive quality.  
Gate soft launch: mid Android ≥55 FPS p50 at boss enrage.  

### 9–12. UX / Store / Content / Balance
See severity table. Content table:

| Content | Now | Soft-launch floor |
|---------|----:|------------------:|
| Enemies | ~15 | 25–40 |
| Bosses | 4 | 8–12 |
| Weapons | 12 | 20–40 |
| Abilities + EVOs | ~26+8 | OK |
| Scenarios | ~17 | Strong |
| Chapters | 4 | Thin |

---

## Improvement plan (roadmap)

### Phase 0 — Soft-launch GO gate (1–2 weeks) — **do first**

| # | Work | Owner signal | Done when |
|---|------|--------------|-----------|
| 0.1 | Boss TTK retune + `boss_ttk_sec` analytics | B1 | Stage5 median TTK ∈ [40, 90]s |
| 0.2 | Rewarded-ad revive UI + funnel events | M1 | Device AdMob reward → revive works |
| 0.3 | Production Firebase + AdMob + IAP sandbox on device | S1 | `ship:check` green + 1 real rewarded + 1 sandbox buy |
| 0.4 | Kill photo floors in combat runtime | A1 | Only Path B floors/props in run |
| 0.5 | Device matrix: iPhone SE class + mid Android | Perf | ≥55 FPS p50 boss |

**Exit:** closed soft launch / TestFlight OK.

### Phase 1 — Competitive soft launch (2–3 weeks)

| # | Work |
|---|------|
| 1.1 | Sample audio: hub + combat + boss (12 SFX) |
| 1.2 | BP rewards honesty (medkits, skin unlock) |
| 1.3 | Shop cards from combat atlas (no AI JPG mismatch) |
| 1.4 | FTUE funnel to first boss + coach marks |
| 1.5 | +1 chapter + +1 boss |
| 1.6 | End-of-run double coins + soft starter offer (stage≥3) |
| 1.7 | Weekly modifier loud badge + reward mul |

**Exit:** open soft countries; measure D1, revive ARPU, boss reach.

### Phase 2 — Chart / scale readiness (4–8 weeks)

| # | Work |
|---|------|
| 2.1 | Hand MagicaVoxel (or hired) character kits on same frame grid |
| 2.2 | Content pack: +enemies, +weapons with unique patterns |
| 2.3 | Mid-term meta: weapon stars / talent (capped) |
| 2.4 | Liveops content drops (not labels only) |
| 2.5 | Split engine combat systems; CI perf budgets |
| 2.6 | ASO creative A/B from real combat footage |
| 2.7 | Offer sequencing (first death, day-2 login, BP push) |

**Exit:** paid UA test; scale only if CPI < LTV.

---

## KPI gates (do not scale UA until green)

| KPI | Soft-launch target | Hard fail |
|-----|-------------------|-----------|
| D1 | ≥ 35–40% | < 28% |
| D7 | ≥ 12–15% | < 8% |
| Session length | 4–8 min median | < 2.5 min |
| Boss reach session-1 | ≥ 35% | < 20% |
| Boss TTK stage 5 | 40–90s median | < 20s or > 150s |
| Revive ad complete rate | ≥ 25% of deaths with offer | < 10% |
| FPS mid Android | p50 ≥ 55 | p50 < 40 |

---

## What NOT to do

1. **Do not** rewrite to Fate War 3D / Unity full remake mid soft-launch.  
2. **Do not** add energy walls before first boss.  
3. **Do not** sell power skins.  
4. **Do not** claim “$1M/mo ready” from code alone — UA + LTV close that gap.  
5. **Do not** ship more procedural art layers until P0 mon + balance are green.

---

## Recommended next action

**Implement Phase 0 only** (boss TTK, ad revive, keys checklist, combat art quarantine, device FPS).  
Then closed soft launch. Iterate on data before Phase 1 content.

---

*Audit is intentionally harsh. Code quality systems (caps, scenarios, hash, mon catalog) are real assets — market readiness is a separate bar.*


---

## Phase 0 implementation status (v2.3.0)

See [PHASE_0_SOFT_LAUNCH.md](./PHASE_0_SOFT_LAUNCH.md). Code pack shipped: boss TTK, ad revive UI, floor quarantine, TTK analytics.
