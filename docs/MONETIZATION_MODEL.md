# REVOXEL NEON — Monetization model (skins + soft/hard)

## Principle
- **No pay-to-win skins.** All skins are cosmetics only (`MONETIZATION.skinsAreCosmeticsOnly`).
- Weapons cost **coins (₿)** and change feel (fair grind).
- **Gender:** every lane has **Male + Female** variants.

## Currency lanes

| Lane | Currency | What | Examples |
|------|----------|------|----------|
| Free | — | Base pilots | Apex Rookie M / F |
| Soft | ₿ coins | Mid cosmetics | Scout, Sakura, Gold |
| Hard soft | ◆ gems | Premium cosmetics | Void Runner M / F |
| Real money | $ IAP | Legend suits + gems | Apex Legend M/F, Duo, gem packs |

## Player flows
1. Play → earn ₿ → buy coin skins / weapons / hangar.
2. Daily + rewarded ads → more ₿ (and optional BP XP).
3. Buy gem pack ($) → spend ◆ on Void skins.
4. Buy Apex skin ($) → instant equip (or Duo bundle).

## IAP catalog (store SKUs)
See `src/lib/monetization/iap.ts`:
- gems_s / m / l  
- remove_ads, bp_premium, starter_pack  
- skin_apex_m, skin_apex_f, skin_apex_duo  

## Why this converts (hybridcasual)
- Free M/F choice day-1 (identity, no wall).
- Coin skins = session goals.
- Gems = sink for $ packs without power creep.
- Apex $ = direct cosmetic impulse + duo upsell.

## KPIs to watch
- Skin equip rate by gender  
- Coin skin AOV vs gem skin conversion  
- Duo attach rate vs single Apex  
- % revenue cosmetics vs remove-ads / gems  
