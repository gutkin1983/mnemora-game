# Engine modularization

## Done (v3.9)
- `engineMath.ts` — clamp/len/norm/dist/walls (extracted from monolith)

## Next slices (when editing combat)
- `engineDeath.ts` — damagePlayer / revive / death_cam (host interface)
- `engineCombat.ts` — tryDash / tryUlt / fire
- `engineSpawn.ts` — spawnWave / spawnEnemy
- Keep `GameEngine` as facade; no dual sources of truth
