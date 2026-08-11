# Feature Gap P0 · v3.46.3

Implemented from 30-feature matrix P0 items.

| # | Feature | Delivered |
|---|---------|-----------|
| 12 | Daily missions | Tappable claim tiles + CLAIM DAILIES |
| 13 | Battle Pass | **30 tiers**, skins T10/20/30, home strip OPEN |
| 14 | Liveops cadence | 90-day calendar chip on home |
| 18 | Starter | Already fixed earlier — measure CVR |
| 25 | Death cards | Existing USP (no change this pack) |
| 26 | Echo | Mastery HUD chip + FTUE step `echo` |
| 29 | FTUE speed | Home 2-step · run 4-step · first-kill focus |

## Files
- `systems/battlePass.ts` — 30 tiers
- `systems/p0GapPack.ts` — dailies/liveops/echo helpers
- `systems/ftueHome.ts` — fast progress
- `progress.ts` — FtueStep + echo
- `GameApp.tsx` — UI wiring
- `engine.ts` — dash advances FTUE echo

## QA
1. Home: 3 dailies · claim when green  
2. Home: LIVEOPS chip D?/90  
3. OPEN BATTLE PASS → 30 rows  
4. First run: MOVE → FIGHT → DASH → Echo chip  
