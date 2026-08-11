# ART-3 · Monetization & liveops surface · v3.45.0

## Delivered

| # | Asset | Path |
|---|--------|------|
| A3.1 | Skin shop cards (full roster) | `public/shop/skins_v3/*.png` |
| A3.2 | Kinetic cosmetics ×6 | `public/shop/kinetic_v3/` |
| A3.3 | Liveops banners ×4 | `public/ui/liveops/` |
| A3.4 | Death card frame | `public/ui/death-card-frame.png` |
| A3.5 | App icon 1024 + feature graphic | `public/icons/app-icon-1024.png`, `public/ui/feature-graphic.png` |

## Wiring
- `shopArt.ts` → skins_v3
- `art3Pack.ts` → banners, kinetic catalog, preload
- Home liveops strip: banner + kinetic row
- `deathShareCard.ts` → frame under content
- Preload on boot

## Competitive test
See `docs/COMP_TEST_ART3_v3.45.0.md` — overall **8.2** vs Archero 2 **8.9**.
