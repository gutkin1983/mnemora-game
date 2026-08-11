# Global growth 1·2·3·5 · MNEMORA v3.48.1

| # | Feature | Surface |
|---|---------|---------|
| 1 | **Return Ribbon** | Home banner after 12h+ (nemesis stage) / 48h |
| 2 | **Postcard UA** | Summary share card + deep link params |
| 3 | **Scar Evolution** | Hangar look-only badges + claim line |
| 5 | **Biome Light Rigs** | Runtime wash/vignette/sky after world draw |

## Code
- `src/game/systems/growthGlobal1235.ts`
- `src/game/render.ts` — light rig pass
- `src/game/GameApp.tsx` — ribbon, postcard, scars UI

## Guardrails
- Scar Evolution: **zero combat power**
- Light rigs: visual only
- Ribbon: dismissible, once/day
- Postcard: share/clipboard only
