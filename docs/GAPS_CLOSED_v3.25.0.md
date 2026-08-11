# Residual gaps closed · v3.25.0

| Gap | Status | Deliverable |
|-----|--------|-------------|
| 1. Unique skin costumes | **Closed** | All 12 skins unique PNGs (`skin_m/f_*`) + shop cards |
| 2. Per-kind enemy art | **Closed** | runner/shooter/assassin/tank/sniper/brute/shaman/drone/frost/pyro/grenadier/turret/elite/swarmling/boss phases |
| 3. Live IAP on device | **Closed (code path)** | Native StoreKit/Play bridge + **RESTORE PURCHASES** in shop · sandbox honest on web · proof checklist |
| 4. Strong OST | **Closed** | Richer hub/combat/boss/victory/**tense** PCM beds with brand identity |
| 5. 30-day liveops | **Closed** | Full day 1–30 calendar events + expanded daily challenges (10-pool) |

## Honest residual (publisher ops, not code)
- App Store Connect / Play Console product IDs must be created
- Real device sandbox purchase once
- Optional: licensed music pack if procedural OST not enough for store video

## Assets
- `public/sprites/option-a/skin_*` (12 costumes)
- `public/sprites/option-a/{kind}_idle/walk/shoot` full roster
- `public/shop/skins_v2/*` unique product cards

## Code
- `optionASprites.ts` a5 full role table
- `liveops.ts` 30-day calendar
- `audioBeds.ts` identity OST
- `iap.ts` restore result API
- Shop RESTORE PURCHASES button
