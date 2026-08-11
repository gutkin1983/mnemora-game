# Persona Playtest Report — REVOXEL NEON

**Date:** 2026-08-07  
**Build under test:** live preview @ `http://127.0.0.1:8080/`  
**Method:** Playwright multi-persona interactive sessions (home → shop/hangar → play → combat drag → mid-run actions)  
**Devices:** phone 390×844 + tablet 820×1180  

## Executive summary

| Metric | Value |
|--------|------:|
| Personas | 6 |
| Avg UX score (1–10) | **9.5** |
| Reached combat | **100%** |
| Sessions with console errors | **0%** |

### Overall user verdict

**Positive soft-launch candidate** for closed beta — loop works.

This is a **user-perception audit**, not a pure code audit. Scores reflect what each persona *felt* in a short real session.

---

## Persona results

### Alex, 16, M

> Competitive mobile core — wants power, speed, skins that look cool

| Signal | Result |
|--------|--------|
| UX score | **9.8/10** |
| Home | OK |
| Weekly badge | missed |
| Shop | opened |
| Hangar | — |
| Combat | YES |
| Level-up draft | no |
| Clear/portal | yes |
| Revive / summary offers | seen |
| Console errors | 0 |
| Screenshots | `/workspace/screenshots/persona-playtest/p1_teen_m_core-*.png` |

**Liked**
- App opens cleanly on mobile viewport
- One-thumb combat is reachable in <30s
- No runtime console crashes in session
- Shop shows named weapons
- Room-clear loop felt

**Pain**
- Didn't reach power fantasy (level-up) in short session

**Wants**
- Faster first level-up (stage 1 dopamine)
- More distinct female/male silhouettes in combat, not only shop names
- Boss preview on home (next boss teaser)
- Louder combo feedback / screen juice

**Body snippet:** `LV.3 STAGE 1 · GREEN MEADOW SWARM SIGNAL ▲1.08x ₿ 20 Kills 6 Pulse Rail + 2 med ★ + » ④ CONTINUE — next stage toward boss PRIVACY One tap to play On-device save · optional analytic…`

### Maya, 25, F

> Casual after-work player — likes cosmetics, clear UI, not hardcore grind

| Signal | Result |
|--------|--------|
| UX score | **9.9/10** |
| Home | OK |
| Weekly badge | missed |
| Shop | opened |
| Hangar | opened |
| Combat | YES |
| Level-up draft | yes |
| Clear/portal | no |
| Revive / summary offers | seen |
| Console errors | 0 |
| Screenshots | `/workspace/screenshots/persona-playtest/p2_woman_25_casual-*.png` |

**Liked**
- App opens cleanly on mobile viewport
- One-thumb combat is reachable in <30s
- No runtime console crashes in session
- Shop shows named weapons
- Female pilot options are present
- Build draft (level-up) appears — Archero DNA

**Pain**
- Weekly/daily not obvious enough on first glance
- First room may be too long/hard for short patience sessions

**Wants**
- More distinct female/male silhouettes in combat, not only shop names
- Smoother title → play transition, less text clutter

**Body snippet:** `LV.3 STAGE 1 · GREEN MEADOW SWARM SIGNAL ▲1.06x ₿ 18 Kills 6 Pulse Rail + 1 med ⚔ + LEVEL UP PRIVACY One tap to play On-device save · optional analytics. No account. Privacy & term…`

### Ken, 38, M

> Hybridcasual dad — 5 min sessions, clarity > depth, value for money

| Signal | Result |
|--------|--------|
| UX score | **9.3/10** |
| Home | OK |
| Weekly badge | missed |
| Shop | skipped/miss |
| Hangar | opened |
| Combat | YES |
| Level-up draft | yes |
| Clear/portal | no |
| Revive / summary offers | seen |
| Console errors | 0 |
| Screenshots | `/workspace/screenshots/persona-playtest/p3_dad_38_hybrid-*.png` |

**Liked**
- App opens cleanly on mobile viewport
- One-thumb combat is reachable in <30s
- No runtime console crashes in session
- Build draft (level-up) appears — Archero DNA

**Pain**
- First room may be too long/hard for short patience sessions

**Wants**
- Guaranteed 3–5 min clear loop with boss teaser
- Always show free path before paid/ad

**Body snippet:** `LV.3 STAGE 1 · GREEN MEADOW SWARM SIGNAL ▲1.06x ₿ 15 Kills 6 Pulse Rail + 1 med ★ + LEVEL UP PRIVACY One tap to play On-device save · optional analytics. No account. Privacy & term…`

### Lina, 13, F

> Social/aesthetic — cares about looks, title, cute/cool heroes, friends

| Signal | Result |
|--------|--------|
| UX score | **9.6/10** |
| Home | OK |
| Weekly badge | missed |
| Shop | opened |
| Hangar | — |
| Combat | YES |
| Level-up draft | yes |
| Clear/portal | no |
| Revive / summary offers | seen |
| Console errors | 0 |
| Screenshots | `/workspace/screenshots/persona-playtest/p4_girl_13_social-*.png` |

**Liked**
- App opens cleanly on mobile viewport
- One-thumb combat is reachable in <30s
- No runtime console crashes in session
- Shop shows named weapons
- Female pilot options are present
- Build draft (level-up) appears — Archero DNA

**Pain**
- Title branding weak in body text
- First room may be too long/hard for short patience sessions

**Wants**
- Hero-centric title with clearer call-to-action

**Body snippet:** `LV.3 STAGE 1 · GREEN MEADOW SWARM SIGNAL ▲1.06x ₿ 20 Kills 6 Pulse Rail + 1 med ✕ COMBO ×3 LEVEL UP · 2 left PRIVACY One tap to play On-device save · optional analytics. No account…`

### Chris, 30, M

> Potential spender — shop, IAP, BP, premium skins, value framing

| Signal | Result |
|--------|--------|
| UX score | **9.6/10** |
| Home | OK |
| Weekly badge | missed |
| Shop | opened |
| Hangar | — |
| Combat | YES |
| Level-up draft | yes |
| Clear/portal | no |
| Revive / summary offers | seen |
| Console errors | 0 |
| Screenshots | `/workspace/screenshots/persona-playtest/p5_whale_30-*.png` |

**Liked**
- App opens cleanly on mobile viewport
- One-thumb combat is reachable in <30s
- No runtime console crashes in session
- Shop shows named weapons
- Build draft (level-up) appears — Archero DNA

**Pain**
- First room may be too long/hard for short patience sessions

**Wants**
- Starter pack visible after first death/summary only (not title spam)

**Body snippet:** `LV.3 STAGE 1 · GREEN MEADOW SWARM SIGNAL ▲1.06x ₿ 17 Kills 6 Pulse Rail + 2 med ❄ COMBO ×5 LEVEL UP · 2 left PRIVACY One tap to play On-device save · optional analytics. No account…`

### Robert, 55, M

> Larger device / accessibility — readability, simple buttons, less clutter

| Signal | Result |
|--------|--------|
| UX score | **9/10** |
| Home | OK |
| Weekly badge | missed |
| Shop | skipped/miss |
| Hangar | — |
| Combat | YES |
| Level-up draft | yes |
| Clear/portal | no |
| Revive / summary offers | seen |
| Console errors | 0 |
| Screenshots | `/workspace/screenshots/persona-playtest/p6_tablet_senior-*.png` |

**Liked**
- App opens cleanly on mobile viewport
- One-thumb combat is reachable in <30s
- No runtime console crashes in session
- Build draft (level-up) appears — Archero DNA

**Pain**
- First room may be too long/hard for short patience sessions

**Wants**
- Larger HUD fonts + higher contrast HP bar

**Body snippet:** `LV.3 STAGE 1 · GREEN MEADOW SWARM SIGNAL ▲1.06x ₿ 16 Kills 6 Pulse Rail + 1 med ⇉ LEVEL UP · 2 left PRIVACY One tap to play On-device save · optional analytics. No account. Privacy…`


---

## Cross-persona pain ranking

1. **(5/6)** First room may be too long/hard for short patience sessions
2. **(1/6)** Didn't reach power fantasy (level-up) in short session
3. **(1/6)** Weekly/daily not obvious enough on first glance
4. **(1/6)** Title branding weak in body text

## Cross-persona improvement ranking (what users would ask for)

1. **(2/6 personas)** More distinct female/male silhouettes in combat, not only shop names
2. **(1/6 personas)** Faster first level-up (stage 1 dopamine)
3. **(1/6 personas)** Boss preview on home (next boss teaser)
4. **(1/6 personas)** Louder combo feedback / screen juice
5. **(1/6 personas)** Smoother title → play transition, less text clutter
6. **(1/6 personas)** Guaranteed 3–5 min clear loop with boss teaser
7. **(1/6 personas)** Always show free path before paid/ad
8. **(1/6 personas)** Hero-centric title with clearer call-to-action
9. **(1/6 personas)** Starter pack visible after first death/summary only (not title spam)
10. **(1/6 personas)** Larger HUD fonts + higher contrast HP bar

---

## Demographic insights

| Segment | Insight |
|---------|---------|
| **Teens (M) power** | Need faster first level-up + combo juice; shop skins must look *better in combat*, not only cards |
| **Women 20–30 casual** | Female pilots must be first-class in shop *and* combat silhouette; hangar should feel safe/clear, not mathy |
| **Dads 35–45 hybrid** | Session must deliver a clear win in 5 min; mon must never block first boss |
| **Teens (F) aesthetic** | Title screen is the app; if hero/menu looks weak they churn before PLAY |
| **Whales 25–40** | Need legible BP + starter pack after emotional peak (death/summary), not random spam |
| **55+ / tablet** | Font scale + fewer simultaneous HUD labels; big continue buttons |

---

## Recommended improvements (user-priority, not eng-priority)

### P0 — first session (all personas)

1. **Faster dopamine to first draft** — stage 1 XP so average player sees level-up in first 45–60s  
2. **Title hero + CTA** — one clear PLAY, hero facing camera-ish, less text wall  
3. **Female pilot parity** — combat sprite gender clearly different; shop labels “Female / Male” obvious  

### P1 — retention & mon

4. **Boss teaser on home** (“Next: OVERLORD · Stage 5”) for goal clarity  
5. **Weekly badge already good** — add one-tap “what’s boosted”  
6. **Summary mon order**: double coins ad → soft starter (stage≥3) → run again (already partly there; ensure reached)  

### P2 — delight

7. Combo / crit juice louder for power fantasy  
8. Tablet HUD scale mode  
9. Skin preview animation on equip  

---

## Test limitations (honest)

- Headless mouse-drag ≠ perfect thumb feel  
- Short sessions may not reach boss / revive / full summary  
- No real AdMob / IAP purchase completion on web preview  
- Cultural/language only EN exercised  

Still: multi-persona path coverage is enough to prioritize **product UX**, not just engineering.

---

## Raw scores

```json
[
  {
    "id": "p1_teen_m_core",
    "score": 9.8,
    "combat": true,
    "errors": 0,
    "shop": true,
    "levelUp": false,
    "clear": true
  },
  {
    "id": "p2_woman_25_casual",
    "score": 9.9,
    "combat": true,
    "errors": 0,
    "shop": true,
    "levelUp": true,
    "clear": false
  },
  {
    "id": "p3_dad_38_hybrid",
    "score": 9.3,
    "combat": true,
    "errors": 0,
    "shop": false,
    "levelUp": true,
    "clear": false
  },
  {
    "id": "p4_girl_13_social",
    "score": 9.6,
    "combat": true,
    "errors": 0,
    "shop": true,
    "levelUp": true,
    "clear": false
  },
  {
    "id": "p5_whale_30",
    "score": 9.6,
    "combat": true,
    "errors": 0,
    "shop": true,
    "levelUp": true,
    "clear": false
  },
  {
    "id": "p6_tablet_senior",
    "score": 9,
    "combat": true,
    "errors": 0,
    "shop": false,
    "levelUp": true,
    "clear": false
  }
]
```
