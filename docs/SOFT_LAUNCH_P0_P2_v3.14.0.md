# Soft-launch pack P0–P2 · v3.14.0 `soft-p0-p2`

Central knobs: `src/game/systems/softLaunchPack.ts`  
Wired: `engine.ts`, `GameApp.tsx`, `types.ts` HudSnapshot

## P0 — implemented

| # | Item | How |
|---|------|-----|
| 1 | Boss enter heal | If HP < 42% → heal to 42%; if <35% also +1 medkit. Message `BOSS PREP · field meds` |
| 2 | Treasure UX | Phase treasure, chest, hint 2.4s, spawn Y 72%, floater “OPEN THE CHEST”, message walk-to-chest |
| 3 | Elite msg dup | Fixed earlier |
| 4 | Hit juice | Crit/big: hitstop, zoom, trauma, CRIT- floaters, haptic |
| 5 | Weapon swap | Longer banner anim, HUD chip scale 1.22, secondary muzzle FX all 12 weapons + haptic |

## P1 — implemented

| # | Item | How |
|---|------|-----|
| 6 | EVO READY banner | After ability pick if evo qualifies; UI gold card |
| 7 | Boss phase HUD | HP bar + ENRAGE / phase name over arena |
| 8 | Daily dungeon | Existing mode + label (kept) |
| 9 | Chapter stars on home | Ch1–3 star labels via `chapterStarSummary` |
| 10 | ALMOST! retry | Button on death_cam/revive; 55% HP + invuln + shield |

## P2 — implemented (scope-honest)

| # | Item | How |
|---|------|-----|
| 11 | Art | No full redraw (engine constraint); juice/FX pass instead |
| 12 | Weapon secondary FX | All 12 weapon IDs unique muzzle FX |
| 13 | BP visual track | Home mini 10-tier track (XP/claimed colors) |
| 14 | Haptics | `haptic()` on shoot/hit/crit/enrage/death/almost + native bridge already present |
| 15 | ASO video | Not auto-generated this pass — use existing sim pipeline |

## QA (automated)

| Check | Result |
|-------|--------|
| Home BP + stars | ✅ |
| Treasure phase + chest + hint | ✅ |
| Boss enter 25% HP → 42% + medkit | ✅ |
| Almost retry → playing 66 HP | ✅ |
| Typecheck | ✅ |

## Knobs

```ts
// softLaunchPack.ts
SL_P0.bossEnterMinHpRatio = 0.42
SL_P0.critHitStop = 0.07
SL_P1.almostRetryHpRatio = 0.55
SL_P1.evoBannerSec = 2.2
```
