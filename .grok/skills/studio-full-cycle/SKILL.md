---
name: studio-full-cycle
description: >
  Full-cycle hybridcasual game studio checklist for REVOXEL NEON (and similar
  Archero-class browser games). Load this skill once instead of opening
  design-ui, building-games, generate2dsprite, generate2dmap, controls, juice,
  and monetization notes separately. Triggers on "studio", "full cycle",
  "analyze whole game", "ship build", "audit", "все блоки", "гейм студия".
metadata:
  short-description: "One-shot studio QA: design, combat, art, meta, ship"
---

# Studio Full-Cycle (Hybridcasual)

Use this file as the **single entrypoint** for end-to-end game review and ship.
Deeper references still live under sibling skills; this is the **order of work**
and the **must-pass criteria**.

## Skill map (when to open deeper docs)

| Block | Sibling skill / ref |
|-------|---------------------|
| Overlay / title / HUD / shop | `design-ui` |
| Loop, dt, pool, mobile | `building-games` |
| Aim/move, twin-stick | `building-games/genres/topdown-twin-stick` |
| Shake, hitstop, particles | `building-games/game-feel-juice` |
| 2D sprites / sheets | `generate2dsprite` + `game-asset-core` |
| Maps / floors / props | `generate2dmap` + `game-tilesets` |
| WASD invert issues | `controls` (not primary for auto-shoot) |
| Icons / UI chrome art | `game-ui-icons` |

## Production loop (every full audit)

1. **Triage product** — core loop, genre honesty, monetization honesty  
2. **Playtest** — title → hangar/shop → run → clear → portal → death/summary (mobile 390 + desktop)  
3. **Combat feel** — aim/facing, bullets readable, no mid-fight draft spam  
4. **Biomes/art** — floor + props match chapter; no purple fatigue; chroma clean  
5. **Meta** — hangar, shop skins+weapons, daily, BP preview  
6. **Perf** — compact arrays, spatial hash, adaptive substeps, no console errors  
7. **Ship** — typecheck, `npm run build`, archive, leave dev on `:8080`

## Must-pass checklist

### Product / loop
- [ ] One-thumb move + **auto-aim fire** (never stop-to-shoot)
- [ ] Room clear → reward/offer → portal → next stage
- [ ] Ability draft **only** on start pick / room clear / death restart — not every shot
- [ ] Boss every 5, treasure every 3 (config)
- [ ] Free play (no energy wall); revive ×1 free

### Combat
- [ ] Facing/aim = nearest enemy (rifle overlay tracks shots)
- [ ] Distinct player vs enemy projectiles (style + color)
- [ ] Enemy roles differ by stage (runner/archer/knight/mage/boss)
- [ ] Separation so enemies don't stack into one blob
- [ ] Pickups magnet + vacuum on clear
- [ ] Juice: trauma² shake, hit flash, floaters, muzzle (respect reduced-motion)

### Presentation
- [ ] Title: hero art, biome strip, primary CTA, bank coins
- [ ] English-only player strings in UI
- [ ] HUD: HP/XP, stage/chapter, coins, kills, combo
- [ ] Biomes: meadow/snow/desert/highland floors + matching houses

### Meta / mon
- [ ] Hangar upgrades (ATK/HP/crit/luck/speed)
- [ ] Shop: **skins + weapons**
- [ ] Daily claim + BP preview
- [ ] Save versioned localStorage

### Engineering
- [ ] dt-capped update; fixed feel on hitch
- [ ] Bullet physics config (`projectiles.ts`)
- [ ] Spatial hash + compactInPlace (cache)
- [ ] `startup.sh` + `0.0.0.0:8080`
- [ ] `npm run typecheck` + `npm run build` green

## Severity rubric (when fixing)

| Sev | Examples | Action |
|-----|----------|--------|
| P0 | Blank canvas, crash, unplayable controls | Fix before anything else |
| P1 | Mid-fight levelup spam, no loot collect, wrong aim | Same turn |
| P2 | Ugly title, biome mismatch, weak juice | Same ship pass |
| P3 | Copy polish, minor VFX | If time |

## Ship artifacts

- Live preview (dev server left up)
- `/workspace/screenshots/qa-*.png`
- Source archive under `/workspace/artifacts/`
- Short product summary for non-engineers
