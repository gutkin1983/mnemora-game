# Audit packages P0 + P1 + P2 — implemented (v2.9.0)

Build: `audit-p0-p1-p2` · shipTier: **`soft_launch_candidate`**

## P0
| Item | Status |
|------|--------|
| Empty home prop `src` | Conditional render house/tree |
| shipTier honesty | `soft_launch_candidate` |
| Goals pulse when daily ready | `.goals-claimable` |
| Device mon | still checklist — tier renamed |

## P1
| Item | Status |
|------|--------|
| BGM beds | hub / combat / boss modes + **playBossStinger** |
| Prop craft | denser meadow house + tree |
| Hangar pilot preview | atlas male/female + ranks |
| Elite modifiers | `systems/eliteMods.ts` · SHIELD/HASTE/SPLIT/VAMP/ARMOR |
| Systems extract | eliteMods + rogueRooms |
| Push re-engagement | `lib/native/push.ts` stubs + daily plan |

## P2
| Item | Status |
|------|--------|
| New boss | **MAGMA DUKE** + `magma_erupt` phase |
| Scenario pack | merchant_bazaar, healing_shrine, elite_gauntlet, ashen_caldera |
| Rogue room hooks | heal/coin on stage enter by cadence |
| Ability icon atlas | draft orbs use `getAbilityIconDataUrl` |
| ASO | see `docs/ASO_PACK.md` (process; UA not runnable in sandbox) |

## Verify
- Home: dual pilots, no empty src console spam  
- Goals pulses when daily claimable  
- Hangar shows pilot  
- Loadout shows ability icons  
- Elites can show SHIELD/HASTE/… tags  
- Typecheck clean  
