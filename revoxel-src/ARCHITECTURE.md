# Revoxel — Architecture Analysis & Product Pivot

## 1. What the code actually is

**Stack:** Unity (mobile) · Zenject DI · UniRx · NavMesh · VoxelImporter · Lean Touch · I2 Loc

**Genre truth (from scripts + gameplay video):**  
Not a FPS “Pixel Gun” clone. Core is **top-down Archero-like**: joystick move, target lock, stage clear, ability roulette on level-up, energy meta, IAP/ads.

App Store title (“pixelgun shooter”) **mis-sells** the product → wrong audience, high bounce.

## 2. Module map (~299 C# scripts)

```
Bootstrap / Loading
  LoadingController, LoadingScreenController, GameInstaller, GameCoreInstaller

Meta (heavy)
  MainMenuView, ScrollStreets (chapters)
  Inventory / Blacksmith forge-dismantle
  Shop, IAPManager, BattlePass*, DailyQuests*, DailyRewards*, OfflineReward*
  EnergyCurrency, BitCoinCurrency, HardCurrency, ReputationLevel
  MatrixOfLuck, RouleteAbilitites (skill draft UI)

Session runtime
  GameMechanicController          ← god-object hub
  MainCharacter + PersonBase
  AttackHandler + PatternAttack* (SimpleAttack, multishot patterns)
  ActiveAbylity / AbylityProjectiles / AbylityBufs
  Enemy* (melee/range/flying/boss) + NavMeshAgent
  LevelMap, Chapter configs (CSV import)
  HUD, revive, game over, FlyingHUD damage numbers
  VoxelExplosion, CameraShake3d
```

### Core loop (as implemented)

1. Main menu chapter select → spend **Energy** (max 30, PLAY ×5 on UI).
2. Load linear corridor `LevelMap` stages.
3. Player moves with joystick; **combat focuses when movement stops** (`IsMyMovementStop` gates shooting focus).
4. Kill enemies → XP → `TemporaryLevelCharacter` → `ChoseActiveAbilities` roulette.
5. Abilities mutate attack patterns (multishot, ricochet, pierce, elemental DoTs…).
6. Death → revive (ad / 30 gems) → else Game Over (handcuffs art).
7. Soft currency bitcoins, hard gems, battle pass, shop.

## 3. Strengths worth keeping

| Asset | Why it matters |
|---|---|
| Ability / projectile effect system | Real Archero DNA: multishot, ricochet, bolt, poison, blaze |
| Data-driven balance (CSV + configs) | Ship content without code |
| Enemy variety + bosses | Content depth exists |
| Voxel art + explosion FX | Visual identity |
| Zenject + reactive currency | Meta plumbing is mature |

## 4. Why it didn’t rank (architecture × product)

1. **Control model fights Archero**  
   Shooting/focus heavily tied to **stopping**. Asian mobile winners (Archero, Survivor.io) **auto-attack while moving**. Video shows stand-and-shoot corridor fights → less flow, more accidental deaths.

2. **God controller**  
   `GameMechanicController` owns camera, levels, enemies, loot, ads, quests, inventory hooks, UI. Hard to iterate modes, balance, or A/B onboarding.

3. **Meta before fun**  
   Energy wall, battle pass, shop, wheel, seasons — midcore shell on a core that needs stickiness first. With ~6 ratings, players never reached endgame; they bounced on friction.

4. **Level design = corridor**  
   Long purple street, sparse cover, same silhouette every stage. Archero sells **room = puzzle** (walls, angles, safe pockets). Video stage 4 death is multi-angle turret pressure without readable cover language.

5. **Positioning mismatch**  
   Marketing: cyberpunk FPS. Gameplay: casual Archero. ASO pulls wrong keywords; retention metric dies.

6. **Incomplete passive layer**  
   Several `PassiveAbyl` / equipment specification branches are empty stubs — power fantasy incomplete.

7. **Session death spiral**  
   Early revive paywall + energy gate + loading blue screens (video) → D1 retention poison for Asia hyper-casual/midcore hybrid.

## 5. Target product (Asia mobile 2025–26)

**Positioning:** Archero-class **auto-shoot roguelite arcade** · neon voxel cyber · **one-thumb**, 3–8 min runs.

**Competitive frame:** Archero (room clear + skill draft), not Pixel Gun.

**Non-negotiables for charts in CN/SEA/KR/JP casual action:**

- Auto-aim fire **while moving**
- 3-card ability draft on level-up (readable icons + rarity)
- Stage clear → portal → next (dopamine beat every 40–90s)
- Boss every 5 stages
- **No energy on first sessions** (or soft energy after session 5)
- ZH-first UI, big numbers, crit pop, coin rain
- Soft monetization: cosmetics / battle pass cosmetics-first; revive after free once

## 6. Recommended Unity architecture (rebuild)

```
App
 ├─ Meta (thin): home, best stage, cosmetics, soft IAP
 └─ Run
     ├─ RunController (state machine only)
     ├─ PlayerMotor (move input)
     ├─ AutoCombat (nearest target, fire patterns)
     ├─ AbilitySystem (SO definitions + stacks)
     ├─ Wave/RoomDirector (prefab rooms, not infinite corridor)
     ├─ EnemyBrain (seek / kite / turret / boss phases)
     ├─ Juice (shake, hitstop, floaters, pooling)
     └─ EconomyRun (coins/xp local to run → summary)
```

**Rules:**  
- No gameplay logic in UI MonoBehaviours.  
- Abilities = ScriptableObjects with `Apply(PlayerRuntime)`.  
- Pool all projectiles/enemies/floaters.  
- `GameMechanicController` responsibilities split into 5–7 services.

## 7. What the web prototype demonstrates

**REVOXEL NEON** (browser preview):  
Archero controls, ability draft, room cover, boss stages, ZH/EN, free revive once, no energy wall, neon + sakura juice.

Use it as **design source of truth** for the Unity rebuild — not a store binary.

## 8. Ship checklist for Unity chart push

1. First 60s: kill → level-up card → clear room → portal (no menu maze).
2. Auto-attack always on.
3. 30 handcrafted rooms before procedural.
4. Soft launch SEA; creative = vertical video of multishot+ricochet, not FPS trailer.
5. Rename/ASO: drop “pixelgun”; use archero/survivor/roguelite action keywords in locale.
6. Energy only after FTUE complete + stage 10.
