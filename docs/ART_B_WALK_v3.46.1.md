# ART-B · 4-frame walk + shoot · v3.46.1

## Delivered
| Role | Frames |
|------|--------|
| hero_m / hero_f | idle, walk0–3, shoot |
| runner (+ swarmling) | idle, walk0–3, shoot |
| shooter (+ sniper) | idle, walk0–3, shoot |

## Code
- `animFrameFromState` → 4-phase cycle
- `optionASprites.frameFile` → real walk2/walk3 files
- Preload all 6 frames per role

## Smoke
uniqueWalk = walk0..walk3 · all key sheets naturalWidth > 0
