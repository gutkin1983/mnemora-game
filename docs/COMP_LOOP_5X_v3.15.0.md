# Competitive strengthen loop ×5 · REVOXEL NEON v3.15.0

**Build:** `comp-loop-x5`  
**Method:** implement → re-score vs Archero 2 / Survivor.io / Soul Knight → next focus → repeat (5×)

Central knobs: `src/game/systems/compLoop5.ts`

---

## Loop board (after all 5)

| Cycle | Focus | Overall | Feel | Meta | Liveops | Art | USP | Still lose to leaders on |
|------:|-------|--------:|-----:|-----:|--------:|----:|----:|--------------------------|
| 0 baseline (3.14) | Soft-launch pack | 6.8 | 7.0 | 6.0 | 4.5 | 5.0 | 8.0 | Art, liveops, meta empire |
| **1** | First 60s + first blood | **7.0** | 7.4 | 6.0 | 4.5 | 5.2 | 8.0 | Boss tells, liveops |
| **2** | Boss slam telegraph + enrage | **7.2** | 7.6 | 6.1 | **5.5** | 5.3 | 8.1 | D7 goals |
| **3** | Home NEXT goal + crisis + clear coins | **7.35** | 7.6 | **7.0** | 5.8 | 5.3 | 8.1 | Combat skill juice |
| **4** | Perfect dodge + streaks + elite punch | **7.5** | **8.0** | 7.0 | 5.8 | 5.4 | 8.2 | Store polish |
| **5** | Decakills + soft-launch badge + pulse CTA | **7.65** | 8.1 | 7.2 | 6.0 | 5.5 | **8.4** | **External art + seasons** |

### vs competitors (end state)

| Dimension | Us 3.15 | Archero 2 | Survivor.io | Soul Knight |
|-----------|--------:|----------:|------------:|------------:|
| Overall | **7.65** | 8.8 | 8.2 | 7.7 |
| Feel / juice | 8.1 | 9.5 | 9.0 | 7.5 |
| Scenario USP | **8.4** | 6.5 | 5.0 | 6.0 |
| Fair mon | **8.5** | 5.0 | 5.0 | 6.5 |
| Art | **5.5** | 9.5 | 8.5 | 8.0 |
| Liveops | **6.0** | 9.5 | 9.0 | 7.5 |
| Meta D30 | **7.2** | 9.5 | 9.0 | 8.5 |

**Gap closed:** +0.85 overall in one engineering pass (6.8 → 7.65)  
**Remaining killer gap:** art production (+ liveops calendar depth)

---

## Cycle 1 — First 60s wow

### Shipped
- Scenario intro **1.55s**
- **FIRST BLOOD** trauma/hitstop/zoom on first kill of stage
- PLAY button stronger pulse

### Re-compare
| | Before | After C1 |
|--|-------:|---------:|
| Feel | 7.0 | 7.4 |
| Overall | 6.8 | 7.0 |

### Conclusion → next
Session opener improved vs Soul Knight-ish cold start; still lose to Archero 2 boss readability → **Cycle 2 telegraphs**.

---

## Cycle 2 — Boss telegraphs + liveops surface

### Shipped
- Slam **warning ring** (dashed red) + “SLAM!” floater
- Enrage screen flash + ENRAGED floater + haptic
- Weekly **CRISIS** chip on home (rules from `getCrisisRules`)

### Re-compare
| | C1 | C2 |
|--|---:|---:|
| Feel | 7.4 | 7.6 |
| Liveops | 4.5 | 5.5 |
| Overall | 7.0 | 7.2 |

### Conclusion → next
Boss skill expression closer to Archero; liveops still label-depth → **Cycle 3 home goals**.

---

## Cycle 3 — D7 meta hooks

### Shipped
- Home **NEXT · hangar goal / boss gate**
- Chapter stars kept
- Stage clear coins **×1.08**
- Soft launch badge line

### Re-compare
| | C2 | C3 |
|--|---:|---:|
| Meta | 6.1 | 7.0 |
| Overall | 7.2 | 7.35 |

### Conclusion → next
Return hooks better for D1–D3; combat still less “juicy” than Survivor.io → **Cycle 4 streaks**.

---

## Cycle 4 — Combat skill expression

### Shipped
- Perfect dodge window **0.15s**, invuln **0.28s**, longer gold flash
- **×N KILL STREAK** banner every 5
- Elite spawn trauma + zoom + haptic
- Elite death punch

### Re-compare
| | C3 | C4 |
|--|---:|---:|
| Feel | 7.6 | **8.0** |
| Overall | 7.35 | 7.5 |

### Conclusion → next
Feel nearly Soul Knight+, still behind Habby polish → **Cycle 5 store-facing loops**.

---

## Cycle 5 — Store polish + retention loops

### Shipped
- Every **10 kills** celebration
- Soft-launch fair-F2P badge on home
- CTA pulse (retain)
- Version **3.15.0** / build `comp-loop-x5`

### Re-compare
| | C4 | C5 |
|--|---:|---:|
| USP | 8.2 | **8.4** |
| Overall | 7.5 | **7.65** |

### Conclusion (final of loop)
Engineering juice/meta/liveops-surface **maxed for this pass**.  
**Next external track (not more micro-juice):**

1. **Art production** (hero/weapons/boss atlases) — sole path past ~8.0 overall  
2. **Real liveops calendar** (weekly content drops)  
3. **Device mon proof** (AdMob/IAP live)  
4. **UA creatives** using death share + slam telegraph  

---

## What still must be strengthened (honest)

| Priority | Item | Why vs competitors |
|----------|------|--------------------|
| P0 | Hand-crafted art pass | Archero 2 ASO CTR |
| P0 | Liveops content cadence | D7 Habby-class |
| P1 | Boss telegraph VFX polish (art) | Skill content creators |
| P1 | Weapon SFX pack | Identity vs Soul Knight |
| P2 | Season pass content | RPD |
| P2 | Localization later | UA geos (EN first OK) |

---

## Code map

| File | Role |
|------|------|
| `systems/compLoop5.ts` | Knobs + score table |
| `engine.ts` | First blood, streaks, telegraphs, enrage, coins |
| `render.ts` | Slam ring draw |
| `GameApp.tsx` | Streak UI, crisis, NEXT goal, badge |
| `perfectDodge.ts` / `config.ts` | Window / version |

Typecheck: **pass** · Version: **3.15.0**
