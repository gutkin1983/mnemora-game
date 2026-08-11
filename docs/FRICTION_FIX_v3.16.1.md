# Friction tickets → implementation · v3.16.1 `friction-fix`

Source: persona playtest (age × gender) frictions.

| ID | Friction | Personas | Status | Fix |
|----|----------|----------|--------|-----|
| FRIC-1 | Female combat silhouette weak | Teen F, women | **Done** | Stronger `hero_female` atlas; pink double ring; +8% draw scale |
| FRIC-2 | Slow first power fantasy | Teen M, core | **Done** | XP L1=22/L2=30/L3=42; stage 1–2 kill XP ×1.35 |
| FRIC-3 | Home cognitive overload | Parents, casual | **Done** | Single compact ops card; removed UA/dev noise lines |
| FRIC-4 | Daily/weekly easy to miss | Casual F, parents | **Done** | **DAILY QUESTS** header + larger progress chips first |
| FRIC-5 | Boss spike in short sessions | Parents 35–45 | **Done** | S1 fewer/softer enemies; earlyTaken 0.94; firstBossHpMul **0.82** |
| FRIC-6 | Free path before ads | Parents, western | **Done** | Revive copy: **1) FREE · 2) Ad · 3) Gems**; FREE button already top |
| FRIC-7 | HUD density / small text | Senior, tablet | **Done** | Combat HUD boost CSS (11–13px floor) |
| FRIC-8 | Combo juice quiet | Teen M | **Done** | Streak trauma/zoom/haptic + larger banner |

## Files
- `systems/frictionFix.ts` — knobs + ticket list  
- `abilities.ts` — xpForLevel  
- `config.ts` — early difficulty  
- `bosses.ts` — firstBossHpMul  
- `charAtlas.ts` / `render.ts` — female read  
- `engine.ts` — early XP + streak juice  
- `GameApp.tsx` — home compact + revive labels + HUD  

## Residual (not fully closable in web art budget)
- Commercial AAA silhouette quality (needs external art)  
- Live device IAP proof for whales  
- Optional UI “large text” settings toggle (partially covered by boost)

## Expected persona impact
| Segment | Before pain | After |
|---------|-------------|--------|
| Teen F | silhouette | pink ring + hair mass |
| Teen M | slow dopamine | faster draft + streaks |
| Parents | home mess + boss | compact card + softer first boss |
| Casual F | miss dailies | DAILY QUESTS first |
| Senior | tiny type | HUD boost |
