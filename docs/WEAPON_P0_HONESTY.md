# Weapon P0 honesty — shipped v3.12.1

**Build:** `p0-weapon-honesty`

## Changes

| Fix | Detail |
|-----|--------|
| **Single dmg source** | `WEAPON_PHYS.*.dmgMul = 1` always; damage only from `WEAPON_DEFS` + `applyWeaponToPlayer` |
| **Twin** | Removed `multishot += 1` (pattern twin only); slight dmg/ROF trim |
| **Vulcan** | No multishot; dmgMul 0.58→**0.88**, fire 1.55; longer bullet life |
| **Shotgun** | dmgMul 0.72→**0.98**, fire 0.58; pellet mul 0.82; better range/KB |
| **Flame** | dmgMul 0.72→**0.96**; longer life/reach |
| **Thunder** | bolt chain 0.55→**0.35**; bolt stacks 1 (not 2); burst pellet trim |
| **Mastery** | XP on kill + room clear; combat mods in `applyWeaponToPlayer(level)` |
| **Swap lock** | Can't spam swap while `weaponSwapAnim > 0.55` |
| **Caps** | fireRateMulMax 1.55, dmgMulMax 1.45 |

## Runtime check
- Twin multishot = 0  
- Vulcan ROF ~5.3, no multishot  
- Mastery XP increments on grant/kill path  
- Typecheck clean  

## Follow-ups (P1)
- Role-range tuning (flame short-range multiplier)
- Vortex true return path
- Shop live firing preview
