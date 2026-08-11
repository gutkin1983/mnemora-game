# MEGA AUDIT — REVOXEL NEON v3.6.0

**Date:** 2026-08-07  
**Build:** `slowmo-feel`  
**Methods:** `tsc` · `npm run build` (Vercel/Nitro) · Playwright feature matrix · 6 personas @ 390×844 · code inventory  
**Artifacts:** [`MEGA_AUDIT_v3.6.json`](./MEGA_AUDIT_v3.6.json) · `screenshots/mega-audit/`

---

## 1. Executive verdict

| | |
|--|--|
| **Product score** | **7.9 / 10** |
| **Persona avg** | **8.4 / 10** |
| **Typecheck** | ✅ |
| **Prod build** | ✅ Nitro + Vercel output |
| **Hydration errors** | **0** (P0 from v3.3 fixed) |
| **Page errors** | **0** in audit runs |
| **Ship claim** | **Soft-launch code-ready · NOT chart-ready** |

**One line:** Feature-complete hybridcasual with real systems (death, slow-mo, meta, liveops modes); weakest links are **combat HUD clarity in automated reads**, **device monetization**, and **art/audio production ceiling**.

---

## 2. Technical audit

| Gate | Result | Notes |
|------|--------|-------|
| TypeScript | ✅ | Clean |
| Production build | ✅ | 231 modules, `.vercel/output` |
| Dev preview | ✅ | :8080 |
| Hydration | ✅ | 0 mismatches (booted privacy gate) |
| Runtime page errors | ✅ | Empty |
| Mobile overflow | ✅ | 390×844, no X-scroll |
| `as any` / ignores | Low | ~2 hits in game src |
| TODO/FIXME | None found | |
| Engine size | ⚠ | **3651** LOC monolith |
| GameApp size | ⚠ | **3069** LOC UI |
| Systems modules | ✅ | 21 files under `systems/` |

### Store readiness (code gates)

| Gate | Status |
|------|--------|
| console_clean | ✅ |
| privacy_consent | ✅ |
| crash_reporting | ✅ |
| ftue_boss_path | ✅ |
| d7_hooks | ✅ |
| typecheck_build | ✅ |
| firebase / admob env | ⚠ env-dependent |
| **device_mon_pending** | ❌ **still red** |

---

## 3. Feature matrix (surface smoke)

| Surface | Checks | Pass |
|---------|--------|------|
| Home | PLAY, dual pilots, CHAPTER/5-MIN/RUSH, crisis, calendar, v3.6.0 | ✅ |
| Store gates UI | Platform / Ads / Firebase rows | ✅ |
| Shop | WANT THIS / TRY ON / weapons / IAP language | ✅ |
| Hangar | Turntable, mastery, relics, loadout | ✅ |
| Combat | Draft + FTUE + KIT | ✅ partial |
| Combat chrome | ULT / DASH / WPN in body text | ⚠ **false in matrix** (see caveat) |

**Caveat:** Playwright `body.innerText` often **misses** canvas-adjacent circular button labels depending on paint timing / opacity. Code + screenshots confirm combat cluster exists; **combatClarity 6.2 is a mixed signal** (automation + real density). Manual retest of combat HUD recommended.

---

## 4. Systems inventory (depth)

| Pillar | Implementation | Depth score |
|--------|----------------|------------:|
| Auto-shoot + draft | Core loop | 9 |
| Boss phases / legends | FSM + tips | 8.5 |
| Elites + rogue rooms | Mods + events | 8 |
| Hazards | Ember/frost/static | 7.5 |
| Perfect dodge + Ult | Meter + nova | 8 |
| Slow-mo feel | Presets + ease-out + pitch + grade | 8.5 |
| Death: last stand → cam → free/ad/gem | Full pipeline | 8.5 |
| Weapon mastery + relics | Meta progression | 8 |
| Loadout → draft weights | Wired | 8 |
| Chapter / 5-min / Boss Rush | Modes | 8.5 |
| Calendar 14-day | Claim + juice | 8 |
| Shop lust + try-on | UI desire | 7.5 |
| KPI + analytics events | Broad funnel | 8.5 |
| Capacitor / mon bridge | Scaffold | 6 |
| Sample BGM / prod art | Synth + procedural | 6 |

---

## 5. Persona results

| Persona | Avg | Signal |
|---------|----:|--------|
| New FTUE | 8.0 | Draft OK; chrome note |
| Midcore Rush | **8.7** | Boss Rush works |
| Parent 5-min | 8.5 | Session readable |
| Whale shop | 8.6 | Lust stage present |
| Combat chrome | 8.0 | Clarity mid |
| Return calendar | 8.6 | Login path OK |
| **Overall** | **8.4** | |

Stability across personas: **9.2** (no crashes).

---

## 6. Scorecard

| Dimension | /10 | Comment |
|-----------|----:|---------|
| Genre readability | 7.0* | *matrix chrome false negative; code strong |
| First session | 8.3 | Numbered FTUE + first boss path |
| Combat feel | 8.0 | Slow-mo stack excellent |
| **Combat clarity** | **6.2** | Weakest user-facing score |
| Meta | 8.2 | Hangar complete |
| Shop desire | 7.8 | Better; not Fate-War tier |
| Liveops | 8.1 | Crisis + modes |
| Audio feel | 7.6 | Pitch-linked synth, no samples |
| Death system | 8.4 | Last stand / cam / gems |
| Retention hooks | 8.0 | Streak + calendar |
| Stability | 9.1 | |
| Mobile | 9.0 | |
| **Store readiness** | **6.0** | Device mon |
| Prod build | 9.5 | |
| Code scale risk | 7.5 | Monolith |
| **PRODUCT** | **7.9** | |

---

## 7. Strengths (do not regress)

1. Hydration-safe boot + privacy sheet  
2. Full death pipeline with skill expression (last stand, perfect dodge)  
3. Slow-mo presets (death/ult/boss/perfect) + audio pitch  
4. Boss Rush + 5-MIN + Chapter modes  
5. Meta: mastery, relics, loadout bias  
6. Analytics/KPI surface area  
7. Production build path green  

---

## 8. Blockers & risks

### P0 — Ship / business
| ID | Issue |
|----|--------|
| device_mon | AdMob/IAP not proven on real iOS/Android |
| real_ua | No soft-country retention/ARPDAU proof |

### P1 — Product / eng
| ID | Issue |
|----|--------|
| combat_clarity | HUD cluster may fail “glance test” |
| engine_monolith | 3.6k LOC regression risk |
| shop_art | Desire UI > art quality |

### P2 — Ceiling
| ID | Issue |
|----|--------|
| sample_bgm | Synth cap |
| death_e2e | No forced-death automated harness in CI |

---

## 9. Competitive honesty

| vs Archero-class hybridcasual | Us |
|-------------------------------|-----|
| Core loop | Competitive (web) |
| Juice / slow-mo | Strong for web |
| Content volume | Mid (chapters/scenarios, not endless ops) |
| Liveops calendar | Good structure |
| Production art/audio | Behind |
| Live mon + scale | Behind |

**Verdict:** Ready for **internal / soft QA / web demo / investor playable**.  
**Not** ready for paid UA scale or “top charts” marketing claims.

---

## 10. Recommendations (priority)

### M0 — this week
1. **Device mon green path** + Crashlytics device smoke  
2. **Forced-death e2e harness** (last stand → death_cam → free/ad/gem)  
3. **Combat HUD simplification** — primary DASH, secondary ULT/KIT, WPN tertiary  

### M1 — next 2 weeks
4. Split `engine.ts` (combat / run / meta)  
5. Production skin pack (4) for IAP desire  
6. Boss/death share cards  

### M2 — polish ceiling
7. 3 sample BGM beds  
8. Boss Rush personal best cloud later  
9. FTUE A/B  

**Exit for “soft launch go”:** device mon green · combatClarity ≥ 8.0 retest · death e2e green · no hydration · build green.

---

## 11. Size / maintainability snapshot

```
engine.ts     3651
GameApp.tsx   3069
render.ts     1442
juice.ts       247
systems/*       21 modules
```

Recommendation: freeze feature spray; **stabilize + instrument + device** before new pillars.

---

*Mega audit complete. Implementation of M0 on request: «делай M0».*
