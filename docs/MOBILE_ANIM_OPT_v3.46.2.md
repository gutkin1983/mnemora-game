# Mobile Animation Optimization · v3.46.2

## Goals
Stable 50–60fps on mid phones; no filter/shadowBlur tax; adaptive walk frames.

## Changes
| Area | Optimization |
|------|----------------|
| `animPerf` | Mobile starts **med**; low mem → **low**; hysteresis 40 frames |
| med tier | `forceNoFilter`, `fancyRings=false`, particles 50%, max 80 |
| low tier | 2-frame walk, no labels/ghosts, particles 28%, max 48 |
| Option A draw | No `ctx.filter` on med/low; cheap flash; less sin bob; skip shadow ellipse on low |
| render | All `shadowBlur` gated (`allowShadowBlur` = high only) |
| DPR | Cap 2 / 1.5 / 1.25 by tier (tablet ≤1.75) |
| walk cycle | high/med 4-phase · low 2-phase |

## Verify
1. Phone or DevTools mobile: quality should start med  
2. Stress many enemies → auto low · blur off  
3. Desktop still high when frameMs < 17  
