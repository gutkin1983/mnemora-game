# Path B Art — v2.2.0 (Sprint 6)

## Sprint 6 delivered

| Item | Status |
|------|--------|
| **Soft-cover pierce** | Half cover: chip + bullet continues at ×0.5 dmg (once) |
| **Cover loot** | crate/rock/barrier drop coins, heart, shield, crystal |
| **SOFT badge** | Half cover labeled SOFT (not just LOW) |
| **Hero hand polish** | Belt, boots, visor glint on atlas frames |

## Soft-cover rules

```
half + high lob     → free pass (no chip)
half + flat bullet  → chip cover ×0.45, pierce ×0.5 dmg, once
full + any          → hard stop, full chip
destroy             → loot + wallHash rebuild
```

## Loot table

| Kind | Coins | Heart | Shield | Crystal |
|------|-------|-------|--------|---------|
| crate | 4–9 | 22% | 8% | 4% |
| barrier | 2–5 | 10% | 18% | 3% |
| rock | 1–3 | 6% | — | 2% |

## Verify

1. Shoot **SOFT** cover — bullets continue, weaker
2. Break **crate** — coins scatter
3. High lob (nova/grenade) clears half free
4. Title hero has belt/boots detail
