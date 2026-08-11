# MNEMORA — Game design (handoff)

## Pitch
One-thumb auto-shooter. **Dash leaves an Echo** that keeps firing. Skill identity over gear grind.

## Core loop
1. Enter stage (portrait arena)
2. Move (virtual stick) · auto-fire
3. **Dash** → Echo ghost assists
4. Clear room → draft power (run-only)
5. Boss / treasure · next stage
6. Death → short retry · progress meta (coins, cosmetics, best stage)

## USP
| Pillar | Detail |
|--------|--------|
| Echo Dash | Ghost continues combat after dash |
| Perfect Dash | Double-tap once/run → multi-ghost fantasy |
| Fair mon | Looks ≠ Power · trails/skins/BP/ads |
| Skill prestige | Perfect mastery ranks (status, not stats) |
| Specter Relay | Shared Perfect can seed a short ally next run |

## Modes
- Standard campaign stages
- Daily seed race (fair brag)
- Pulse windows (UTC) optional race multiplier

## Monetization (fair)
- Starter pack (cosmetics currency)
- Remove ads
- Season pass (cosmetics track)
- Echo trails & skins
- Rewarded ads (optional bonuses)
- **No purchasable attack/HP power**

## Technical stack
React 19 · TypeScript · Vite · TanStack Start · Tailwind · Canvas game engine · Capacitor 8 · Firebase Analytics (optional) · AdMob / native IAP plugins

## Main code map
| Path | Role |
|------|------|
| `src/game/engine.ts` | Simulation, combat, stages |
| `src/game/GameApp.tsx` | UI shell, menus, HUD |
| `src/game/systems/*` | Features (echo, mon hooks, liveops) |
| `src/lib/monetization/*` | IAP / ads |
| `src/lib/analytics/*` | GA4/Firebase |
| `public/sprites/` | Art assets |
| `android/`, `ios/` | Native shells |
