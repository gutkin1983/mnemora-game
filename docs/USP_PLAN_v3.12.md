# USP Development Plan — REVOXEL NEON v3.12.0

**Status:** Wave A **shipped in code** (2026-08-07)  
**Build:** `usp-pillars` · version **3.12.0**

## Pillars

| # | USP | Player promise | Primary KPI | Wave A |
|---|-----|----------------|-------------|--------|
| 1 | **Death is content** | “The death you’ll rewatch” | Session, revive ARPU, share | ✅ |
| 2 | **Weapon personality** | “Auto-aim. Manual identity.” | Shop, mid-run swap | ✅ |
| 3 | **Scenario rooms** | “Never the same room twice” | D3–D7 novelty | ✅ |
| 4 | **Boss events** | “Bosses you learn” | Boss reach / creatives | ✅ |
| 5 | **Fair mon** | “Power you understand” | Trust / reviews | ✅ (messaging) |
| 6 | **Web-first** | Browser → native | Funnel CPI | ✅ (existing + packaging) |

## Wave A — what landed

### 1. Death is content
- Death cam **1.35s** cinematic card: RANK / killer / tip / kills
- `deathGrade` + `deathShareLine` for share
- Revive panel shows RANK + share death card

### 2. Weapon personality
- Mid-run cycle toast with **traits** (`×2 muzzle · +ROF`)
- Floater + swap anim
- In-run **weapon identity chip** (name + traits)

### 3. Scenario rooms
- Full-screen **ROOM RULE** title card **1.25s** on combat start
- Scenario chip remains in HUD

### 4. Boss events
- Boss intro uses **Boss Legend** title + tip
- USP line: “Bosses you learn — not HP sponges”

### 5. Fair mon
- Home strip: *Fair shop · no gacha rolls · EN*
- Three USP chips on home

## Wave B (next)
- Weapon mastery visible XP bar in hangar/shop
- 2–3 new high-intro scenarios
- Boss Drill mode entry on home
- Canvas death share image (not only text)

## Wave C (liveops)
- Event flags per USP
- Creative A/B: death clip vs boss clip

## QA
- `docs/USP_QA_v3.12.json` — home USP, weapon swap, death_cam grade pass
- Screenshots: `screenshots/usp-*.png`

## Out of scope
- PvP, gacha lootboxes, art race vs Fate War
