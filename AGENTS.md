# REVOXEL NEON — Agent instructions

## Product
Archero-class hybridcasual auto-shooter (web prototype → Unity later).  
English UI. Free play. Cosmetics + hangar soft mon.

## Full-cycle skill (load first on big audits)
Open **`.grok/skills/studio-full-cycle/SKILL.md`** — consolidates design-ui,
building-games, juice, art, meta, ship. Use sibling skills only for deep dives.

## Stack
React 19 + Vite + TanStack + Canvas 2D combat (`src/game/*`).  
Serve `0.0.0.0:8080` via `/workspace/startup.sh`.

## Biomes (every 5 stages)
| Theme key | Name | Floor | Props |
|-----------|------|-------|-------|
| japan | GREEN MEADOW | grass | meadow house + tree |
| neon | SNOW PEAK | snow | cabin + pine |
| factory | DRYLANDS | desert | tent + cactus |
| void | HIGHLANDS | mountain | stone house + tree |

## Non-negotiables
- No mid-combat ability draft (queue → open on clear)
- Aim/facing = combat target; rifle overlay matches bullets
- Theme-matched floors + buildings
- Production `npm run build` must pass
- Screenshots under `/workspace/screenshots/`

## Key modules
- `engine.ts` — FSM + combat
- `render.ts` / `sprites.ts` — presentation
- `projectiles.ts` / `spatialHash.ts` / `cacheArrays.ts` — perf/physics
- `GameApp.tsx` — HUD / title / hangar / shop
- `meta.ts` / `config.ts` / `abilities.ts` — economy + progression
