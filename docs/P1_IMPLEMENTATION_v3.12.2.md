# P1 implementation — v3.12.2 `p1-balance-scenarios`

From deep-test proposals (balance + content novelty + death tips).

## 1. Weapon ladder honesty

| Weapon | Change |
|--------|--------|
| Twin | fire 1.04, dmg 0.84, pellet mul 0.88 |
| Vulcan | dmg 0.92, fire 1.5 |
| Cryo | slight buff (control value) |
| Shotgun | dmg 0.9, fire 0.55 (less raw than flame) |
| **Rail** | fire **0.8**, longer slug / KB |
| **Acid** | spread5→**arc3**, fire 0.95, dmg 0.62 |
| Nova | fire 0.88, dmg 0.95, weaker arc pellets |
| **Flame** | fire 1.12, dmg 0.78, shorter life |
| **Plasma** | fire 0.72, stronger homing/range |
| Thunder | mild apex (chain still 0.35) |
| Vortex | slight apex buff |
| DoT | poison 0.22 / blaze 0.26 of player dmg |

### Verify vs Pulse (post-P1, relative)

Twin ~1.18× · Vulcan ~1.48× · Rail ~1.19× · Acid ~1.06× · Flame ~1.54× · Thunder ~2× · Vortex ~1.7×

Acid/Flame no longer 4× monsters. Twin no longer free win.

## 2. New scenarios (5)

| ID | Title | Rule fantasy |
|----|-------|----------------|
| fog_of_war | FOG OF WAR | Assassin/sniper mist |
| bullet_waltz | BULLET WALTZ | Dense fire lanes |
| iron_curtain | IRON CURTAIN | Tank wall break |
| crystal_rush | CRYSTAL RUSH | Glass you + them, high loot |
| last_stand_drill | LAST STAND DRILL | Start ~45% HP clutch |

Weekly bias table updated to feature the new set.

## 3. Death tips

Weapon-aware tips (shotgun range, tank vs vulcan, etc.).

## 4. Not in this PR (still open)

- Live device IAP/ad proof
- Full store ASO pack refresh
- Art bar upgrade
