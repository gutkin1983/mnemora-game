# Elite system P0–P2 — v3.13.2

## Bugs fixed
1. `forceElite` hub flag now applied in `spawnWave` (1–2 guaranteed elites + tankier pack)
2. Rogue `eliteBias` same path as forceElite
3. Silent mods on non-elites removed — mods only if `isElite`
4. Rogue title no longer clobbers ELITE banner message

## P0
- Elite challenge rooms: 2 elite slots, preferred kinds, HP/dmg mul
- Teach/force backfill if slots missed

## P1
- ELITE banner UI + `eliteBannerT` + `sfx.warn`
- VAMP regen = **3.5% maxHP/s** (scales)
- ARMOR **15%** damage resist (`eliteArmor` in hurtEnemy); SHIELD 8%
- Mods gated to elites only

## P2
- Stage `DIFFICULTY.eliteTeachStage` (4) + stage%4 rogue challenge
- Mod telegraph VFX: bubble / trail / plates / aura / split orbs
- Mod-flavored shot patterns (haste burst, armor spread, etc.)

## Files
- `systems/eliteMods.ts`, `engine.ts`, `render.ts`, `GameApp.tsx`, `types.ts`, `config.ts`
