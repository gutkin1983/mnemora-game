# ART-0 + ART-1 + Artist brief · v3.43.0

## Shipped

### ART-0 — Art bible
- File: `src/game/artBible.ts` v3.43.0-art0
- Style lock neon-tactical-chibi
- Proportions M/F, palette, biomes, weapon MODES, factions

### ART-1 — Generated pack
| Asset | Path |
|-------|------|
| Home duo / store key | `public/ui/title-duo-art1.png`, `store-key-art1.png` |
| Heroes M/F normalized | `public/sprites/option-a/hero_{m,f}_*.png` |
| Meadow ground | `public/maps/meadow_ground_art1.png` |
| Cottage prop | `public/props/cottage_art1.png` |
| Weapon icons ×8 | `public/shop/weapons_v3/*.png` |

### Wiring
- `titleArt.ts` → duo art1
- `shopArt.ts` → weapons_v3 MODE map
- `visualStyle.ts` → meadow floor pattern
- `artPassV343.ts` preload
- Home poster prefers art1 (not procedural)

### ART-3 — Artist brief
- `docs/ARTIST_BRIEF_ART1_v3.43.md`

## Next (ART-2)
Enemy cast 8 + boss pack + projectiles + walk/shoot true frames (not idle dupes).
