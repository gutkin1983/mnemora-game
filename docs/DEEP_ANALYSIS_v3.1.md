# Deep Analysis — REVOXEL NEON v3.1.0 → Max Package

**Date:** 2026-08-06  
**Method:** code audit + Playwright multi-surface smoke + dead-feature scan  
**Build under test:** 3.1.0 `roadmap-v4-s1`

---

## 1. Executive verdict

| Area | Score /10 | Verdict |
|------|----------:|---------|
| Genre readability | 8.5 | Auto-shoot + draft + boss clear |
| First session structure | 8.0 | FTUE + first boss reward strong |
| Combat feel | 7.0 | Ult/perfect exist; juice incomplete |
| Meta (mastery/relics) | 7.5 | Live UI; draft loadout **not wired** |
| Shop desire | 7.0 | Featured stage OK; not lust-tier art |
| Liveops | 6.5 | Weekly label; no true Crisis mode |
| Audio | 6.5 | Synth modes; no sample beds |
| Stability (web) | 9.0 | 0 page errors in audit |
| Store readiness | 5.5 | Device mon still red |
| **Overall product** | **7.2** | Soft-launch capable code; not chart |

**One line:** Systems-rich hybridcasual with honest gates; max package must **close dead wires**, **raise combat juice**, **add session variety**, not add 20 new screens.

---

## 2. Playtest snapshot (Playwright 390×844)

| Surface | Result |
|---------|--------|
| Home PLAY / dual / FIRST BOSS / ship line | ✅ |
| Shop skins/weapons/price | ✅ |
| Hangar mastery/relic/loadout | ✅ |
| Combat ULT / medkit | ✅ |
| Weapon cycle affordance | ⚠ weak label in UI |
| Console errors | 0 |
| Horizontal overflow | none |
| Ult click in auto-run | not charged yet (expected) |

---

## 3. Critical findings (priority)

### P0 — Broken / dead product promises

| # | Finding | Impact |
|---|---------|--------|
| P0.1 | **Loadout bias never affects draft** (`loadoutDraftWeight` imported, unused) | Hangar control is placebo |
| P0.2 | **Trailer mode** toggles flag only — no camera/render effect | Fake feature |
| P0.3 | Stages feel **samey** — no room hazards / ambush beats | D1 boredom after run 2 |

### P1 — Feel & clarity

| # | Finding | Impact |
|---|---------|--------|
| P1.1 | Ult meter only on small button — easy to miss charge | Ult underused |
| P1.2 | Perfect dodge rare to notice without gold world VFX | Skill expression weak |
| P1.3 | Weapon swap mid-run hard to discover | Build fantasy stuck |
| P1.4 | Boss telegraphs OK code-side; need thicker danger rings | Clutch deaths |
| P1.5 | Weekly modifier on HUD but no **Crisis ruleset** punch | Liveops soft |

### P2 — Content / mon / liveops

| # | Finding |
|---|---------|
| P2.1 | No hazard tiles / moving cover events |
| P2.2 | Mastery level-up has no celebration |
| P2.3 | Relic grant can be overwritten by ROOM CLEAR message same frame |
| P2.4 | Soft-launch mon still device-only |

---

## 4. What is already strong (do not regress)

- Dual pilot home + PLAY hierarchy  
- First boss gems + FTUE → boss path  
- Draft pity + evo inject  
- Boss phases + TTK soft  
- Soft cover pierce  
- 14-day calendar + starter pack offer  
- KPI / store readiness honesty  

---

## 5. Max package decision (this implementation)

**Principle:** fix dead wires → combat juice → variety → clarity. No multiplayer. No fake “Fate War graphics.”

| Package item | Pillar | Why correct |
|--------------|--------|-------------|
| Wire loadout → draft weights | Identity | Makes hangar choice real |
| Trailer cam zoom + letterbox | Growth | Real creatives mode |
| Hazard zones + ambush pulse | Session | Non-predictable stages |
| Ult HUD rail + charge pulse | Feel | Raises ult usage |
| Perfect gold ring world VFX | Feel | Skill readable |
| Weapon swap chip always visible | Clarity | Mid-run arsenal |
| Weekly Crisis combat rules | Liveops | Real weekly hook |
| Mastery level-up fanfare | Meta | Progression dopamine |
| Relic message sticky | Meta | First-clear memory |
| Danger telegraph thickness | Climax | Fairer bosses |

**Out of package (next):** sample BGM, 6 production skins, device mon, realtime MP.

---

## 6. Success criteria after package

- Loadout changes draft distribution (measurable in logs/dev)  
- Trailer mode visible zoom/letterbox  
- ≥1 hazard type active on stage ≥2  
- Ult rail visible during playing  
- 0 new console errors  
- typecheck clean  

---

*Analysis drives package v3.2.0 `max-package-s2`.*


---

## 7. Package shipped → v3.2.0 `max-package-s2`

| Item | Status |
|------|--------|
| Loadout → draft weights | ✅ wired in `buildChoices` |
| Trailer cam zoom + letterbox | ✅ render |
| Hazard zones ember/frost/static | ✅ spawn + tick + VFX |
| Ult HUD rail | ✅ top center |
| Perfect dodge gold wash | ✅ render |
| Weapon chip WPN | ✅ |
| Weekly Crisis rules | ✅ hp/dmg/swarm/fire/coins |
| Mastery level-up fanfare | ✅ |
| Sticky relic/first-boss message | ✅ |
| Boss crisis apply | ✅ |

**Next (not in package):** sample BGM, 6 skins, device mon, hazards on stage 1 off by design.
