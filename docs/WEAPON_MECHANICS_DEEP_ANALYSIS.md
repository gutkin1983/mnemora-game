# Deep analysis: weapon mechanics — REVOXEL NEON v3.12

**Scope:** catalog → apply stats → fire pipeline → projectile phys → status → mastery → mon desire  
**Method:** code audit + effective DPS model (base ATK 28, ROF 3.4, optimistic hit factors)

---

## 1. Architecture (how a shot is born)

```
meta.weapon
  → applyWeaponToPlayer()     // ROF/DMG + passive tags (freeze, pierce…)
  → firePlayer() each tick when fireCd ready
      → playerBulletStyle()   // weapon style (laser ability can override)
      → physForWeapon + physForStyle
      → weaponShotAngles(pattern) + ability multishot/diagonal/side/rear
      → bullets[] with freeze/poison/bolt/blaze/pierce
  → on hit: damage + status + knockback + pierce chain
```

| Layer | File | Responsibility |
|-------|------|----------------|
| Catalog | `weapons.ts` | cost, power, fire/dmg mul, pattern, traits |
| Stats apply | `meta.ts` `applyWeaponToPlayer` | ROF, damage, element stacks |
| Fire | `engine.ts` `firePlayer` | volleys, crit, style tags |
| Physics | `projectiles.ts` `WEAPON_PHYS` | speed, life, homing, KB, phys dmgMul |
| Visual | `weaponArt.ts` | silhouette per gun |
| Mastery | `systems/weaponMastery.ts` | XP→traits (**UI only today**) |

---

## 2. Fantasy matrix (what each gun *should* feel like)

| Weapon | Role | Pattern | Phys signature | Status | Intended play |
|--------|------|---------|----------------|--------|---------------|
| Pulse Rail | Balanced starter | single | trail, mid life | — | Default learn |
| Twin Blaster | DPS stream | twin | light, fast | — | Hold trigger density |
| Vulcan SMG | Spray | single+jitter | short life, low KB | — | Close spray |
| Cryo Lance | Control | single | **homing** | freeze | Pack kite |
| Shard Shotgun | Close | spread5 | high drag, high KB | — | Point blank |
| Rail Cannon | Burst | single | fast, **pierce**, high KB | pierce | Line clear |
| Acid Sprayer | DoT | spread5 | slow, gravity | poison | Soften packs |
| Nova Scatter | AoE burn | arc3 | gravity | blaze | Mid pack |
| Plasma Orb | Smart | single | fat **homing+** | — | Lazy aim |
| Flame Jet | Burn melt | arc3 | short life, low speed | blaze | Face-tank melt |
| Thunder Rod | Element | burst3 | fast bolts | **bolt chain** | Elite delete |
| Vortex Blade | Apex | orbit2 | long life, bounce | ricochet+pierce | Elite killer |

**Good news:** identity *design* is rich (12 guns, 6 patterns, 12 phys profiles, 12 art shapes).  
**Problem:** power numbers + double muls + missing mastery wire make several fantasies **lie**.

---

## 3. Effective power model (honest ranking)

Optimistic eDPS = `ROF × playerDmg × phys.dmgMul × Σ(shot.dmgMul) × hitFactor`

Hit factors: single 1.0 · twin 0.95 · burst3 0.85 · arc3 0.75 · orbit2 0.7 · spread5 0.55 · +homing bonus · short-life penalty.

| Rank | Weapon | eDPS | Cost | Value (eDPS/100₿) | Verdict |
|------|--------|------|------|-------------------|---------|
| 1 | **Thunder Rod** | ~313 | 1150 | 27 | **Overtuned** if bolts connect |
| 2 | Vortex Blade | ~200 | 1300 | 15 | OK apex if bounce works |
| 3 | Nova Scatter | ~188 | 900 | 21 | Strong mid-premium |
| 4 | **Twin Blaster** | ~168 | 280 | **60** | **Best buy** — breaks ladder |
| 5 | Acid Sprayer | ~151 | 820 | 19 | OK DoT |
| 6 | Rail Cannon | ~122 | 760 | 16 | Below twin for price |
| 7 | Flame Jet | ~120 | 1050 | 11 | Weak for cost |
| 8 | Plasma Orb | ~111 | 980 | 11 | Weak pure DPS (saves aim) |
| 9 | Cryo Lance | ~106 | 520 | 20 | OK if freeze valued |
| 10 | Pulse Rail | ~95 | 0 | — | Fair starter |
| 11 | **Vulcan SMG** | ~62 | 420 | 15 | **Undertuned** (double mul crush) |
| 12 | **Shard Shotgun** | ~46 | 640 | 7 | **Worst** unless face-hug meta |

### Critical balance bugs (mechanical)

1. **Double damage mul**  
   `applyWeaponToPlayer` applies `def.dmgMul`, then `firePlayer` multiplies **again** by `WEAPON_PHYS.dmgMul`.  
   Vulcan: 0.58 × 0.65 ≈ **0.38** on catalog+phys. Shotgun ~**0.50**. Flame ~**0.43**.  
   → Spray/close fantasy dies on math.

2. **Twin Blaster stacks twin pattern + `multishot+=1`**  
   Pattern already 2 shots; multishot adds more → early game **king**.  
   Cost 280 makes meta “buy twin, ignore ladder”.

3. **Thunder Rod**  
   burst3 (2.8 pellet sum) + high dmg + bolt chain (0.55× dmg jump) → delete elites/packs.

4. **Mastery combat mods not applied**  
   `masteryCombatMods()` exists; engine only *displays* level.  
   No `masteryXpForKill` grant found on kill path → **mastery is dead systems**.

5. **Boomerang “return”**  
   Vortex uses long life + bounce + ricochet; true return-to-player arc not a dedicated motion mode → fantasy half-delivered.

---

## 4. Layer-by-layer critique

### 4.1 Catalog (`weapons.ts`)
- Clear cost ladder 0→1300 — good mon narrative.  
- Roles cover DPS / control / close / burst / DoT / smart / apex — good.  
- `traits[]` only **copy** for UI; not simulation flags.  
- Pattern enum limited (no charge, no beam hold, no alt-fire).

### 4.2 Apply (`meta.ts`)
- Soft power curve `(power-1)*0.03` is tiny vs phys double-dip.  
- Side effects (freeze/pierce/bolt) are real identity — keep.  
- Vulcan also gets `multishot+=1` while already weak — inconsistent.

### 4.3 Fire pipeline (`engine.ts`)
- Ability patterns stack on weapon patterns → build diversity (good).  
- Crit 1.9× + combo 1.1× at 10 — global, not weapon-specific.  
- Style→status: cryo/acid/thunder/nova/flame inject status ranks — good.  
- `playerBulletStyle` prioritizes weapon def first — **good for identity** (ability freeze no longer paints all guns cryo).

### 4.4 Physics (`projectiles.ts`)
- Best layer: homing, drag, gravity, knockback, substeps — **this is the real USP feel**.  
- Flame short life (0.32) + low speed = melee range; must be strong on hit — currently weak.  
- Shotgun high drag + short life needs high per-pellet reward — currently crushed.

### 4.5 Status combat
| Tag | Effect | Synergy guns |
|-----|--------|--------------|
| freeze | 0.75s+ slow/stop | Cryo |
| poison | 2.4s DoT 28% dmg/rank | Acid |
| blaze | 2s DoT 32% dmg/rank | Nova, Flame |
| bolt | chain 55% dmg | Thunder |
| pierce | multi-target | Rail, Plasma, Vortex |

DoT not in pure eDPS table → Acid/Flame/Nova **underrated in table**, still need tune.

### 4.6 Mastery
Designed L1–L5 traits (Grip→Legend) ~+12–30% power — **not wired**.  
Fix = grant XP on kill/clear + multiply in `applyWeaponToPlayer` or `firePlayer`.

### 4.7 Mid-run swap
- Works; rebuilds stats; toast shows traits.  
- No swap CD → can exploit twin↔rail every frame (minor).  
- No “weapon loadout of 2” limit — all unlocked cycle (OK for collection, weak for buildcraft).

---

## 5. Competitor lens (Archero / Survivor-likes)

| Competitor norm | Our state |
|-----------------|-----------|
| Weapon changes **move kit** (dash ok, range, special) | Only bullet stats + tags |
| Clear “this gun for this room” | Twin dominates most rooms |
| Progression: unlock → invest mastery | Unlock yes; invest **broken** |
| Visual + SFX per gun | Art shapes yes; SFX mostly shared |
| Shop desire = power **and** fantasy | Power ladder dishonest |

---

## 6. Recommendations (priority)

### P0 — honesty pass (1–2 days)
1. **Remove phys `dmgMul` double-dip** OR stop applying catalog dmgMul to player.damage (pick one source of truth).  
2. **Nerf Twin:** either drop `multishot+=1` **or** make pattern single+offset (not both).  
3. **Buff Vulcan/Shotgun/Flame** after single mul path (target eDPS ≥ Pulse × 1.15 at intended range).  
4. **Nerf Thunder** bolt jump 0.55→0.35 or burst dmgMul sum.

### P1 — identity pass
5. Wire **mastery XP + combat mods**.  
6. Weapon-specific **secondary**: shotgun knockback pulse, flame cone DoT aura, vortex true return.  
7. Swap CD 0.35s + optional “equip 2 for run” loadout (buildcraft).  
8. Per-weapon fire SFX / muzzle VFX (cheap retention).

### P2 — content
9. Boss/weapon matchup tips on death (“Shotgun loses at range — swap”).  
10. Weekly “weapon only” challenge.  
11. Shop preview: **live firing range** of selected gun.

---

## 7. Target balance bands (after P0)

| Band | Weapons | Target eDPS vs Pulse |
|------|---------|----------------------|
| Starter | Pulse | 1.00 |
| Early shop | Twin, Vulcan, Cryo | 1.15–1.35 |
| Mid | Shotgun, Rail, Acid, Nova | 1.35–1.55 (at role range) |
| Late | Plasma, Flame, Thunder, Vortex | 1.55–1.85 + utility |

Value should **not** make 280₿ Twin beat 760₿ Rail on every metric.

---

## 8. Verdict

**Systems depth:** high (good skeleton for USP “weapons you feel”).  
**Balance honesty:** medium–low (double mul + twin stacking + dead mastery).  
**Player perception risk:** buy Twin → feel done; buy Shotgun → feel scammed.  
**Publisher risk:** “12 weapons” claim fails playtest if 3 are real.

**Next code step:** P0 honesty pass (single damage source + twin/vulcan/shotgun/thunder retune + mastery wire).

---

*Generated from live code audit · REVOXEL NEON*
