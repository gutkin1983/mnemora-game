# Boss Animation Optimization · v3.44.1

## Problems fixed
1. Triple aura rings + shadowBlur(16) on every frame (mobile GPU cost)
2. Hard phase cut between boss_phase PNGs
3. High-frequency bob on large sprite (felt jittery / "spinning")
4. Frame thrash walk0↔walk1 every paint
5. Full phase VFX + rim + soft ring stacked

## Solution (`systems/bossAnimOpt.ts`)
| Feature | Behavior |
|---------|----------|
| Phase crossfade | 0.38s alpha blend prev→next sheet |
| Frame hold | shoot 120ms / walk 140ms / idle 200ms |
| Heavy motion | low-Hz bob + enrage scale, no double Option-A jitter |
| Aura | single ring, **no shadowBlur**, quality tiers |
| Draw path | `drawBossBodyOptimized` dedicated (filter only on high flash) |
| Preload | all phase×frame sheets at boot |

## Quality tiers
- **high**: aura + light phase VFX + crossfade + filter flash
- **med**: aura + body + white flash overlay
- **low**: flat ring + body only

## Integration
`render.ts` enemy loop → boss branch uses bossAnimOpt; generic enemies unchanged.
