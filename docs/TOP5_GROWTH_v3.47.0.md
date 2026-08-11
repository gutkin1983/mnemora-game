# Top-5 Growth Pack · MNEMORA v3.47.0

| # | Feature | Implementation |
|---|---------|----------------|
| 1 | **Echo Replay Card** | Peak echo kills → shareable canvas card on summary/death |
| 2 | **Memory Nemesis** | Last death saved → elite shadow on nearby stage |
| 3 | **Modal Governor** | Priority queue; starter/FTUE don't stack over run modals |
| 4 | **Splash phonetics** | `neh-MOH-rah` + `AUTO-SHOOT · DRAFT · BOSS` |
| 5 | **Second Wind** | Once/run at ≤15% HP → levelup clutch draft + brief invuln |

## Files
- `src/game/systems/top5GrowthPack.ts`
- `src/game/engine.ts` (spawn, kill, damage, dash window, death save)
- `src/game/GameApp.tsx` (splash, UI, share modal, modal gate)
- `src/game/types.ts` (HUD fields)

## QA
1. Cold boot → splash shows phonetic + genre chip  
2. Die once → next run ~same stage → purple NEMESIS  
3. Drop to low HP → SECOND WIND levelup once  
4. Echo dash multi-kill → end run → SHARE replay card  
5. Starter pack shouldn't cover active levelup (governor)

## Events
`second_wind_offer` · `nemesis_spawn` · `nemesis_kill` · `echo_replay_prompt` · `echo_replay_paint`
