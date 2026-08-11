# Honest deep test — REVOXEL NEON v3.12.1

**Date:** 2026-08-07T11:17:48.019Z

## Executive verdict

| Gate | Result |
|------|--------|
| Typecheck | ✅ |
| Production build | ✅ |
| Phone play (390×844) | ✅ |
| Tablet play (820×1180) | ✅ |
| Console errors | ✅ none |
| Static camera / room 600×1000 | ✅ |
| USP home strip | ✅ |
| Scenario intro | ✅ |
| Death → last stand → cam → revive | ✅ |
| Mastery XP + level | ✅ |
| P0 twin no multishot | ✅ |
| P0 vulcan high ROF | ✅ |
| Weapon fire identity (styles) | ✅ |
| Closed beta ready | **YES (with notes)** |
| Soft launch ready | **NO** |
| Store / paid UA ready | **NO** |

### One-line

> Playable closed-beta quality. Core loop, death USP, camera, and weapon P0 basics work. **Not** store-hit: balance ladder still uneven, live mon unproven, content/art depth insufficient.

## Weapon eDPS table (crit forced 0, 10 forced fires)

| Rank | Weapon | eDPS | vs Pulse | dmg | ROF | shots/fire | bullet/player ratio |
|------|--------|-----:|---------:|----:|----:|----------:|--------------------:|
| 1 | acid_sprayer | 552 | 4.45× | 24 | 5.01 | 5 | 0.92 |
| 2 | flame_jet | 498 | 4.02× | 30 | 5.42 | 3 | 1.13 |
| 3 | nova_scatter | 366 | 2.95× | 32 | 3.81 | 3 | 1.13 |
| 4 | thunder_rod | 351 | 2.83× | 36 | 3.41 | 3 | 1.03 |
| 5 | shard_shotgun | 314 | 2.53× | 29 | 2.33 | 5 | 0.93 |
| 6 | vortex_blade | 275 | 2.22× | 41 | 3.13 | 2 | 1.07 |
| 7 | twin_blaster | 243 | 1.96× | 26 | 4.33 | 2 | 1.08 |
| 8 | vulcan_smg | 174 | 1.4× | 25 | 6.22 | 1 | 1.12 |
| 9 | cryo_lance | 134 | 1.08× | 33 | 3.61 | 1 | 1.12 |
| 10 | rail_cannon | 125 | 1.01× | 41 | 2.73 | 1 | 1.12 |
| 11 | pulse_rail | 124 | 1× | 28 | 4.01 | 1 | 1.11 |
| 12 | plasma_orb | 114 | 0.92× | 41 | 2.49 | 1 | 1.12 |

**Note:** Run may include 1 start ability (inflates ROF/dmg slightly). Double-dip removed: ratios ~0.8–1.1 base, multi-pellet max can be lower per pellet.

## What works (honest strengths)

1. Boot/hydration/mobile shell stable
2. Archero-like static framing holds under movement
3. Death is content path is complete (grade/tip/share fields)
4. Weapon styles distinct (pulse/twin/pellet/rail/flame/…)
5. Twin no longer stacks multishot; Vulcan is spray-ROF; mastery persists
6. Production build succeeds (Vercel/Nitro)

## What fails or is weak (honest)

1. **Cost ladder ≠ power ladder** — ranked eDPS does not follow price order
2. **Flame / multi-projectile** can dominate raw eDPS vs expensive singles
3. **Twin** still strong early value (cheap + 2 pellets)
4. **Plasma / long TTK guns** look weak on raw eDPS (utility not modeled fully)
5. **No device IAP/ad proof** in this test
6. **Retention content** (many unique scenarios long-term) not stress-proven
7. **Art bar** still below Fate War / Habby peers (visual QA only)

## Persona read

- **Casual teen (phone):** likes big buttons, clear goal, fair revive; risks tutorial skip, weapon shop complexity
- **Core hybrid (25-35):** likes draft builds, weapon swap, boss tips; risks ladder still uneven, content depth
- **Whale skin buyer:** likes shop art, dual gender; risks power not in skins (good), desire art mid
- **Archero veteran:** likes room clear, static cam; risks recognizes clone, wants more unique rooms

## Recommendation

- **Ship to 20–50 closed testers** now for fun/retention signals
- **Before soft launch:** P1 balance pass (monotonic-ish cost→power), 3–5 new scenarios, device mon checklist, store screenshots from current USP frames
- **Do not** scale UA yet

Artifacts: `docs/DEEP_TEST_REPORT_v3.12.1.json`, `screenshots/deep/`
