# Balance tension pass — v3.13.1

## Problem
Runs felt free: stage-1 one-shots, soft early muls, high draft power, generous clear heal.

## Changes

| Area | Before | After |
|------|--------|-------|
| Stage 1 | 3× HP10 one-shot | **6 foes, HP~66, 3 hits**, dmg can chip |
| Stage 2 | Soft 5-pack | **8 denser pack** closer mid-map |
| HP/stage | +9.5%/st | **+15%/st** |
| Enemy dmg/stage | +3%/st | **+5.5%/st** |
| Early enemy mul | 0.82–0.96 | **1.0–1.16** |
| Player early dmg mul | 1.12 | **1.0** |
| Player taken early | 0.92 | **1.06** |
| Clear heal | 12% | **8%** |
| Draft Overclock | +25% | **+18%** (soft +10%) |
| Draft AS | +18% | **+14%** |
| Med-Patch | 40% | **30%** |
| ROF base | 3.4 | **3.15** |
| Crit base | 12% | **10%** |
| Rubber band | max 1.38 | **max 1.55**, steamroll steeper |
| Start difficulty.mul | 1.0 | **1.06** |
| Elite from | st7 / 10% | **st5 / 16%** |

## QA snapshot (sim, no hangar)

| Stage | Hits-to-kill | Clear ~ | Dmg taken |
|-------|-------------:|--------:|----------:|
| 1 | 3 | ~13s | ~25 |
| mid | denser packs | longer | meaningful |

Boss remains lethal if AFK (by design).

## Knobs
All in `config.ts` → `DIFFICULTY` + `STAGE_RULES.clearHealPct` + draft in `abilities.ts`.
