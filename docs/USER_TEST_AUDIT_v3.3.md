# User Test + Technical Audit — REVOXEL NEON v3.3.0

**Date:** 2026-08-07  
**Build:** `3.3.0` / `full-scorecard-upgrade`  
**Method:** `tsc` · HTTP smoke · Playwright multi-persona (6) @ 390×844 · heuristic scoring  
**Screenshots:** `/workspace/screenshots/audit-utest/`

---

## 1. Executive summary

| Metric | Result |
|--------|--------|
| Typecheck | ✅ pass |
| HTTP home | ✅ 200 |
| Persona overall (avg) | **8.2 / 10** |
| Weakest agg | **Combat clarity 6.5** |
| Strongest agg | **Mobile 9.0 · Stability ~8.7** |
| Critical bug found | **SSR hydration mismatch** (privacy vs home) |

**One-line:** Product is *coherent and playable* for hybridcasual; combat chrome + shop desire + hydration are the blockers between “good demo” and “sticky store session.”

---

## 2. Technical audit

| Check | Status | Notes |
|-------|--------|-------|
| `npm run typecheck` | ✅ | Clean |
| Dev server :8080 | ✅ | 200 |
| Page errors (most personas) | ✅ | Empty |
| **Hydration mismatch** | ❌ P0 | Seen on parent + whale paths: server renders privacy sheet (`z-[80]`), client renders home meadow — classic `localStorage`/consent gate SSR split |
| Horizontal overflow | ✅ | 390px OK |
| Empty `src` / console spam | ✅ | No console errors in run |

### Hydration root cause (high confidence)

`GameApp` branches first paint on **client-only** consent / meta (`localStorage`). SSR HTML ≠ first client tree → React hydration warning.  
**Risk:** rare layout flash, worse Lighthouse/store webview reviews, noisy crash analytics.

**Fix direction:** render a neutral shell until `mounted`/`useEffect`, or always SSR the same gate then swap.

---

## 3. Aggregate scores (all personas)

| Dimension | Avg |
|-----------|----:|
| homeClarity | 8.5 |
| ftue | 8.0 |
| **combatClarity** | **6.5** |
| shopDesire | 7.5 |
| metaDepth | 8.0 |
| bossRush | 8.0 |
| shortSession | 7.5 |
| returnHooks | 8.0 |
| stability | 8.7 |
| mobile | 9.0 |
| **Persona overall** | **8.2** |

---

## 4. Persona results

### Teen M · casual action — 8.2
- **Quote:** *“Cool but chrome is noisy.”*
- ✅ PLAY, dual pilots, crisis  
- ⚠ Weapon swap affordance weak; combat clarity 6.5  
- **Wants:** bigger boss wow, less HUD noise  

### Woman 25 · hybridcasual — 8.1
- **Quote:** *“Female pilot is there; shop still not must-buy.”*
- ✅ Female pilot on home; shop has prices/skins  
- ⚠ Desire stage not lust-tier  
- **Wants:** emotional skin fantasy, cleaner combat  

### Man 32 · midcore — 8.5
- **Quote:** *“Boss Rush is the right mode for me.”*
- ✅ Hangar mastery/relics/loadout; Boss Rush enters  
- **Wants:** post-rush ranking, deeper mid-run identity  

### Parent 40 · 5-min — 8.2
- **Quote:** *“Can play in a break if death isn’t punishing.”*
- ✅ Session UI readable; calendar reachable  
- ❌ **Hydration error** on path  
- **Wants:** explicit “3 minutes clear” promise, soft death  

### Whale · collector — 8.2
- **Quote:** *“Calendar ok; need lust-tier skins and showcase.”*
- ✅ Meta + return hooks  
- ❌ Hydration error; shop desire 7.5 not whale-pull  
- **Wants:** try-on, showcase, exclusive drops  

### New player FTUE — 8.2
- **Quote:** *“Draft makes sense after one tap.”*
- ✅ Draft appears  
- ⚠ Combat clarity 6.5; WPN weak  
- **Wants:** one golden path, less simultaneous labels  

---

## 5. What works (do not break)

1. Home PLAY hierarchy + dual pilots  
2. Boss Rush as midcore hook  
3. Hangar mastery / relics / loadout surface  
4. Calendar / streak return language  
5. Mobile layout stability  
6. Draft-as-FTUE moment  

---

## 6. Gap analysis vs top hybridcasual

| Leader pattern | Us now | Gap |
|----------------|--------|-----|
| Silent first 10s clarity | Many banners | Home diet |
| One primary combat verb | ULT/DASH/WPN/KIT | Affordances competing |
| Boss = shareable moment | Intro OK, fight tell weak | Climax VFX/tells |
| Shop = want | Featured OK | Lust stage 2.0 |
| Death = learn | Revive OK | No teach recap |
| Zero SSR drama | Hydration fail | Mount gate |

---

## 7. Improvement proposals (prioritized)

### P0 — Ship / session integrity

| ID | Proposal | Why (from test) | Effort | KPI |
|----|----------|-----------------|--------|-----|
| **P0-1** | **Fix hydration** — client-mount gate before privacy/home branch | Parent/whale errors | S | crash-free, web vitals |
| **P0-2** | **Home information diet** — one crisis line, hide ship/debug, collapse ops | Teen “noisy”; D1 load | S | D1 |
| **P0-3** | **Combat message throttle** — max 1 toast / 1.2s; elite as pip not banner | Combat clarity 6.5 | S | session length |

### P1 — Retention & conversion

| ID | Proposal | Why | Effort | KPI |
|----|----------|-----|--------|-----|
| **P1-1** | **Shop lust stage 2.0** — larger preview, idle anim, “Equip preview”, scarcity tag | Woman 25 + whale | M | IAP CTR |
| **P1-2** | **FTUE golden path** — single coach: Move → Draft → Kill streak → “Boss in N” | New player | S | stage-1 clear |
| **P1-3** | **Quick Run as “5-MIN RUN”** with stage count badge | Parent persona | S | short-session complete |
| **P1-4** | **Weapon fantasy pulse** — muzzle color flash + name toast 0.6s on swap | WPN weak across personas | M | weapon engagement |
| **P1-5** | **Boss in-fight tells** — phase color rim + safe-lane flash | Teen/midcore wow | M | boss clear % |

### P2 — Depth & liveops

| ID | Proposal | Why | Effort | KPI |
|----|----------|-----|--------|-----|
| **P2-1** | **Boss Rush local best + medal** | Midcore 8.5 loves mode | M | D7 rush replays |
| **P2-2** | **Death recap card** — killer + tip + one CTA | Parent rage | S | revive accept |
| **P2-3** | **Calendar claim juice** | Return hooks good→great | S | D7 |
| **P2-4** | **Hangar skin turntable** | Whale showcase | L | skin IAP |
| **P2-5** | **Store mon checklist UI** (device) | Ship readiness | M | soft launch |

---

## 8. Recommended next sprint (1 week)

```
Day 1–2  P0-1 hydration + P0-2 home diet + P0-3 message throttle
Day 3–4  P1-2 FTUE path + P1-3 5-min label + P1-4 weapon pulse
Day 5    P1-1 shop lust stage + P1-5 boss tells (partial)
Day 6    P2-2 death recap + P2-1 rush medal
Day 7    Persona re-test (same 6) — target combatClarity ≥ 8.0
```

**Exit gate:** hydration 0 · combatClarity ≥ 8 · shopDesire ≥ 8 · overall ≥ 8.5

---

## 9. Honest product stance

- **Not a fail** — personas average **8.2**, systems are real.  
- **Not chart-ready** — combat clarity + desire + hydration + device mon.  
- Best ROI: **P0 package (3 items)** before any new content dump.

---

*Audit only — no code changes in this document pass. Implement on request: “делай P0”.*
