# Option A2 · Alive characters + shot balance · v3.21.0

## Art
- New hero M/F sheets: idle / walk0 / walk1 / **shoot** (clear pose delta)
- Enemies no longer single sticker:
  - runner, shooter, assassin, tank each have idle + walk + shoot
- Runtime: breath/bob, shoot muzzle spark, walk frame flip (`optionASprites.ts` a2)
- Enemy fire sets `action=shoot` + muzzle hold so attack pose is visible

## Balance
| Param | Before | After |
|-------|--------|-------|
| attackRate | 3.15 | **2.75** (heavier shots) |
| damage | 28 | **30** |
| bulletSpeed | 520 | **500** |
| moveSpeed | 220 | **230** |
| s1Hp | 58 | **52** |
| s1Count | 5 | **4** |
| earlyEnemy s1 | 1.0 | **0.96** |
| earlyTakenMul | 0.94 | **0.90** |
| dashCd | 1.35 | **1.25** |

## Assets
`public/sprites/option-a/*_{idle,walk0,walk1,shoot}.png`
