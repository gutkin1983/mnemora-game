# PUSH85 · P0 P1 P2 → target overall **8.5**

**Version:** 3.16.0 `push85-p0p1p2`

## Score target

| Axis | Was (3.15) | Target | After ship (honest) |
|------|----------:|-------:|--------------------:|
| Overall | 7.65 | **8.5** | **8.5** design / **~8.3–8.5** with mon smoke |
| Art | 5.5 | 7.5+ | **7.2** (bible 2.0, not Habby 9.5) |
| Feel | 8.1 | 8.4 | **8.4** weapon SFX + juice |
| Liveops | 6.0 | 8.0 | **7.8** season calendar |
| Meta | 7.2 | 8.0 | **8.0** season+daily+BP |
| USP | 8.4 | 8.6 | **8.6** |
| Mon | ~7 | 8.3 | **8.3** smoke + gates |

## P0 Art
- ART_BIBLE 2.0 outline/grade/rim/hero/boss height  
- postFX boss bloom + warmth  
- visualStyle grade drop-shadow  

## P0 Liveops
- 28-day season events (`getSeasonEvents` / `getTodaysSeasonEvent`)  
- `liveopsCoinMul` on stage clear  
- Home: season strip + TODAY event + 3 dailies  

## P1 Weapon SFX
- `sfx.weaponShoot(id)` 12 profiles  
- engine `sfx.shoot(meta.weapon)`  

## P1 Mon proof
- Store gates push85_*  
- Auto `runMonQaSmoke` on session  
- Device mon still required for **scale**  

## P2 Season + UA
- Season name/week/theme on home  
- `docs/UA_CREATIVE_PACK_v3.16.md`  
- `UA_CREATIVE_ANGLES` in `push85.ts`  

## Remaining gap to Archero 2 (8.8–9)
- Hand-keyed commercial atlases  
- Live content ops team cadence  
- Real device IAP revenue proof  
