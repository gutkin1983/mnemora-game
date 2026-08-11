# Art Pass P0 · P1 · P2 · v3.19.0 `artpass-p0p1p2`

Implements plan from `ART_ANALYSIS_AND_PLAN_v3.18.md`.

## P0 — Unify (style lock)
| Ticket | Change |
|--------|--------|
| P0-1 | Shop **combat language only** — photoreal JPG no longer product truth (`shopArt.ts`) |
| P0-2 | Floors **v3** denser painted voxels (`visualStyle.ts` floor_v3, cell 12) |
| P0-3 | **Art Bible 3.0** `styleLock.shopEqualsCombat` (`artBible.ts`) |
| P0-4 | Prop/char atlas rebuild on boot; labels **COMBAT LOOK** |

## P1 — Characters
| Ticket | Change |
|--------|--------|
| P1-1 | Char atlas **112px**, stronger outline, cache bust `ap1` |
| P1-2 | Hero draw height 70, boss 110 |
| P1-3 | **Boss phase aura** + **elite chrome ring** in render |

## P2 — Juice
| Ticket | Change |
|--------|--------|
| P2-1 | Player bullet **motion trails** by weapon style color |
| P2-2 | Existing per-weapon muzzle FX kept |
| P2-3 | Death share **voxel frame** corners + grid |

## Files
- `systems/artPassP012.ts`
- `artBible.ts`, `shopArt.ts`, `visualStyle.ts`, `charAtlas.ts`, `render.ts`, `deathShareCard.ts`, `skins.ts`, `GameApp.tsx`

## Expected score lift
Art/VFX **~6.9 → ~7.6–7.9** (unity + juice). Full **8.5** still needs external hand-authored sprite sheets (Phase 1 commercial).
