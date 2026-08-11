# REVOXEL NEON — Unity Port Brief

**Audience:** Unity developer (mobile, Android-first, Asia soft-launch)  
**Source of truth:** Web prototype `src/game/*` (playable) + this brief  
**Goal:** Port feel + rules 1:1; stack is Unity, not copy-paste TypeScript  
**Out of scope v0.1:** multiplayer, server meta, full BP liveops, UGC  

---

## 0. One-liner

**One-thumb auto-shoot roguelite:** move → auto-fire nearest → draft 3 ability cards → clear room → portal → hangar meta. Soft monetization. No energy wall. ZH/EN.

**Do not build:** stop-to-shoot FPS, energy gate, hard paywall before stage 3, long corridors without rooms.

---

## 1. Success criteria (Definition of Done)

### Vertical slice (Sprint 1–2) — shippable internal demo
- [ ] Left-thumb virtual joystick + optional WASD/gamepad
- [ ] Auto-aim + auto-fire while moving (never require stop-to-shoot)
- [ ] 1 hero, 4 enemy kinds, 1 boss
- [ ] Room clear → portal → next stage
- [ ] Ability draft UI (3 cards) on start + level-up
- [ ] 1 free revive per run
- [ ] Hangar: 3 permanent upgrades + coin bank
- [ ] Juice: hit flash, damage numbers, camera shake, hitstop on heavy hit
- [ ] 60 FPS mid on target mid-device (e.g. Snapdragon 7-class)
- [ ] Portrait 1080×1920 safe area; one-thumb lower 40% free of critical HUD

### Soft-launch candidate (Sprint 3–6)
- [ ] Full 26 abilities (data-driven)
- [ ] Treasure every 3 / boss every 5
- [ ] 4 skins (cosmetics)
- [ ] Daily login reward
- [ ] Ads stub (+50% coins) + 1 IAP remove-ads / starter pack stub
- [ ] Analytics: `run_start`, `stage_clear`, `ability_pick`, `death`, `revive`, `iap_impression`
- [ ] ZH/EN strings table

---

## 2. Reference map (web → Unity)

| Web file | Unity responsibility |
|----------|----------------------|
| `types.ts` | Shared models / enums / DTO |
| `engine.ts` | `GameFlowController` + combat systems |
| `abilities.ts` | `AbilityCatalog` ScriptableObjects |
| `meta.ts` | `MetaSaveService` (PlayerPrefs / JSON file) |
| `juice.ts` | `JuiceService` (Cinemachine impulse, Time.timeScale) |
| `audio.ts` | AudioMixer groups Master/Music/SFX |
| `render.ts` | Visual only — replace with URP sprites/VFX |
| `GameApp.tsx` | UI Toolkit or uGUI screens + input |

**Rule:** Match **timings, phases, economy formulas** from web first; art can be placeholder.

---

## 3. Recommended Unity stack

| Layer | Choice | Notes |
|-------|--------|-------|
| Engine | **Unity 6 LTS** (or 2022.3 LTS if studio standard) | Mobile IL2CPP |
| Render | **URP 2D** | Top-down orthographic |
| Input | **Input System** + on-screen stick | Same API for touch/gamepad |
| DI | Optional Zenject/VContainer | Keep controllers thin |
| UI | **UI Toolkit** or uGUI | Cards + hangar must be fast |
| Data | **ScriptableObjects** + JSON balance | Abilities/enemies/chapters |
| Tween | DOTween | Cards, punch, UI |
| Audio | AudioMixer 3 buses | Master / Music / SFX |
| Save | JSON + PlayerPrefs | Schema version field |
| Ads/IAP | stubs interfaces | `IAdsService`, `IIapService` |
| Analytics | **Firebase Analytics** | `IAnalytics` → same event names as web `src/lib/analytics/events.ts` — full setup: `docs/FIREBASE_UNITY_SETUP.md` + `unity-handoff/Firebase/` |

**Architecture style:** systems + pure data, **no god-object** (lesson from old Revoxel `GameMechanicController`).

---

## 4. Scene list

| Scene | Purpose |
|-------|---------|
| `Boot` | Services, save load, locale, audio, analytics init → load `Hub` |
| `Hub` | Home / Hangar / Shop / BP preview / Play button |
| `Run` | Entire run (stages stay in one scene; room rebuild, not load per stage) |
| `DevSandbox` | (optional) spawn enemies, test abilities |

**Run scene hierarchy (suggested):**

```
Run
├── Systems
│   ├── GameFlowController
│   ├── CombatSystem
│   ├── AbilitySystem
│   ├── SpawnSystem
│   ├── RoomBuilder
│   ├── JuiceService
│   └── RunEconomy
├── World
│   ├── RoomRoot (floor, walls, cover, portal)
│   ├── Player
│   ├── Enemies
│   ├── Projectiles
│   └── VFX
├── Camera (Cinemachine Virtual + confiner)
└── UI_Run (overlay canvas: HUD, cards, revive, clear, summary)
```

---

## 5. Prefab list (minimum)

### Characters
- `Player_NeonUnit` — Rigidbody2D kinematic or CharacterController2D, `PlayerMotor`, `AutoShooter`, `Health`, `Dash`
- `Enemy_Runner` — chase
- `Enemy_Shooter` — keep distance + shoot
- `Enemy_Drone` — circle + dive
- `Enemy_Turret` — static aim
- `Enemy_Tank` — slow high HP
- `Enemy_Elite` — tank + aura/modifiers
- `Enemy_Boss_Chapter1` — multi-phase HP bar

### World
- `Room_Rect` — bounds + nav/walk area
- `Cover_Block` — blocks player/enemy movement + bullets optional
- `Portal_Exit` — trigger after clear
- `Pickup_XP`, `Pickup_Coin`, `Pickup_Heal`
- `Chest_Treasure`

### Combat
- `Projectile_Player` / `Projectile_Enemy`
- `OrbitOrb`, `LaserBeam`, `DeathBomb`, `GroundPoison`

### UI
- `Card_Ability` (rarity frame)
- `HUD_Root`, `Panel_LevelUp`, `Panel_Revive`, `Panel_Summary`
- `Panel_Hangar`, `Panel_Shop`, `Panel_Home`

---

## 6. ScriptableObject data model

```
Assets/Data/
  Abilities/
    Ability_Multishot.asset
    ... (26)
  Enemies/
    Enemy_Runner.asset
    ...
  Chapters/
    Chapter_01.asset   // stage curve, boss ref, biome tint
  Meta/
    Upgrade_Atk.asset
    Upgrade_Hp.asset
    ...
  Economy/
    EconomyConfig.asset  // coin rates, revive, ad mult
  Juice/
    JuiceConfig.asset    // trauma, hitstop ms, shake
```

### AbilityDef (mirror web)
```
id, nameEN, nameZH, descEN, descZH
rarity: Common|Rare|Epic|Legend
maxStacks, tag, icon, color
modifiers[]  // e.g. AddStat, AddProjectilePattern, OnKill, OnHit
```

### PlayerStats (runtime)
Mirror `PlayerStats` in `types.ts`: hp, maxHp, damage, attackRate, bulletSpeed, moveSpeed, multishot, diagonal, side, rear, ricochet, pierce, elements, shield, magnet, crit, orbit, deathBomb, laser, split, vampire, thorns, giant, lucky, xp, level, coins, invuln, dashCd.

### MetaSave (persist)
```
version, bankCoins, bestStage, maxCombo, totalKills, totalRuns
upgrades: { atk, hp, crit, luck, speed }  // 0..10
skin, unlockedSkins[]
dailyClaimDay, dailyStreak
bpXp, tutorialDone
```

---

## 7. Game phases (must match web)

```
title → pick_start → playing ⇄ levelup
                  → clear → (treasure if stage % 3 == 0)
                  → (boss_intro if stage % 5 == 0)
                  → portal → next stage
                  → revive (once) | gameover → summary → Hub
```

| Phase | Player control | UI |
|-------|----------------|-----|
| `pick_start` | locked | 3 cards, must pick 1 |
| `playing` | joystick + dash | HUD |
| `levelup` | locked / slow | 3 cards |
| `clear` | short | “CLEAR” banner → portal active |
| `treasure` | short | open chest → reward |
| `boss_intro` | locked ~1s | boss name plate |
| `revive` | locked | Free / Ad / Give up |
| `summary` | locked | grade, coins, stats → Hub |

---

## 8. Core systems (implementation order)

### A. Input & motor (Day 1–2)
- Virtual joystick left zone; deadzone 0.15
- `move = stick * moveSpeed * (1 + meta.speed*0.04 + ability move)`
- Dash: short burst + i-frames + afterimage; cooldown
- **Camera follows player**, soft damp; confiner = room bounds

### B. Auto-shoot (Day 2–3)
- Find nearest enemy in range (priority: alive, not invuln)
- Fire rate from `attackRate` (lower interval = faster)
- Bullet patterns from stacks: forward N, ±45°, side, rear
- Pierce / ricochet as bullet properties
- **While moving always allowed to fire**

### C. Room & spawn (Day 3–5)
- Build rect room + 2–6 cover blocks (seeded random)
- Wave size scales with stage; elite chance late
- Stage clear when `enemiesAlive == 0` and no pending spawns
- Portal spawns center/exit; touch → `stage++`

### D. Ability draft (Day 4–6)
- Pool weighted by rarity + `lucky`
- Exclude maxed stacks
- Apply via pure functions / command pattern on `PlayerStats`
- Show EN/ZH by locale flag

### E. Progression inside run
- XP gems → level → `levelup` phase
- Coins drop → run wallet → banked on summary
- Combo counter on chained kills (timeout ~2s)

### F. Meta hangar (Day 5–7)
| Key | Effect / rank | Cost base (web) |
|-----|---------------|-----------------|
| atk | +8% damage | 80 * scale |
| hp | +10% max HP | 80 |
| crit | +3% crit | 100 |
| luck | +5% loot/rare weight | 90 |
| speed | +4% move | 70 |
| Max rank | 10 | cost grows per rank |

Apply hangar bonuses **at run start** before pick_start.

### G. Juice checklist (parallel)
| Event | Feedback |
|-------|----------|
| Hit enemy | flash white, dmg number, light trauma |
| Crit | stronger number color, punch zoom |
| Kill | small explosion, combo SFX |
| Player hurt | red vignette, trauma, invuln blink |
| Level up | freeze cards in, sting SFX |
| Boss enter | slow-mo 0.3s, title card |
| Dash | afterimage trail |
| Death | heavy shake → revive panel |

Use **trauma²** camera shake (not raw linear).

---

## 9. Content tables (v0.1 targets)

### Enemies
| Kind | Behavior | Notes |
|------|----------|-------|
| runner | seek player | glass cannon |
| shooter | kite + projectile | medium |
| drone | orbit then lunge | aerial-ish layer |
| turret | fixed, high fire | cover teaches dodge |
| tank | slow, high HP | elite precursor |
| elite | tank + buff | gold tint |
| boss | telegraphs, 2–3 patterns | every 5 stages |

### Abilities (26 — implement in 3 waves)
**Wave A (vertical):** multishot, damage, attack_speed, max_hp, heal, pierce, rear, crit  
**Wave B:** diagonal, side, ricochet, freeze, poison, bolt, shield, magnet, move_speed  
**Wave C:** orbit, death_bomb, laser, split, vampire, thorns, giant, blaze, lucky  

### Economy (soft)
- 1 **free** revive / run
- Optional rewarded ad: +50% run coins (stub OK)
- Skins: 0 / 400 / 900 / 1500 bank coins (cosmetics only)
- **No energy / ticket wall**
- No forced IAP before first boss (stage 5)

---

## 10. Two-week sprint plan (1 Unity mid/senior)

### Week 1 — Playable loop
| Day | Deliverable |
|-----|-------------|
| 1 | Project URP2D, Boot/Hub/Run, Input stick, player move + camera |
| 2 | Auto-shoot + 1 enemy + HP + death |
| 3 | Room builder + cover + clear + portal + stage++ |
| 4 | XP/level + 8 abilities + 3-card UI |
| 5 | Boss stub stage 5 + treasure stub stage 3 |
| 6 | Hangar 3 upgrades + save/load + summary coins |
| 7 | Juice pass + SFX stubs + bugfix + record 60s gameplay video |

### Week 2 — Content + soft mon hooks
| Day | Deliverable |
|-----|-------------|
| 8–9 | Rest of enemies + ability A–B abilities |
| 10 | Revive flow + daily login + skins shop UI |
| 11 | Ads/IAP interfaces + analytics events |
| 12 | ZH/EN table + ASO screenshot scene |
| 13 | Balance pass vs web prototype (side-by-side) |
| 14 | Device test + crash free + handoff build |

---

## 11. Balance port rules

1. Open web prototype and **time first clear / first death / first boss**.
2. Match order of magnitude: TTK trash ~0.5–1.5s early; player dies to greed not unfair snipes.
3. Ability power should create **build fantasy** by stage 8–12 (screen clear moments OK).
4. Hangar must not trivialise stage 1–3 (caps / soft %).
5. Put all numbers in SO/JSON — designers retune without code.

---

## 12. Monetization interfaces (do not hardcode SDKs in gameplay)

```csharp
public interface IAdsService {
  bool IsRewardedReady();
  void ShowRewarded(string placement, Action<bool> onResult);
}
public interface IIapService {
  void Purchase(string productId, Action<bool> onResult);
}
public interface IAnalytics {
  void Track(string evt, Dictionary<string, object> props);
}
```

**Firebase production:** `FirebaseAnalyticsService` → `Firebase.Analytics.LogEvent` using the **same event names** as web (`src/lib/analytics/events.ts`). See `docs/FIREBASE_ANALYTICS.md`.

Placements: `revive_paid`, `double_coins`, `shop_bonus`.  
Default v0: mock implementations (always success / log).

---

## 13. Analytics event minimum

| Event | Props |
|-------|-------|
| `app_open` | locale, version |
| `run_start` | meta_power, skin |
| `ability_pick` | id, rarity, stage, level, slot |
| `stage_clear` | stage, time_s, hp_pct |
| `boss_kill` | stage |
| `player_death` | stage, build_hash |
| `revive` | free\|ad |
| `run_end` | stage, coins, grade, kills, duration |
| `hangar_upgrade` | key, rank, cost |
| `skin_unlock` | id |
| `ad_impression` / `iap_click` | placement |

---

## 14. QA checklist (port acceptance)

- [ ] Can complete stage 5 with free revive unused on first try (skilled)
- [ ] Cards readable ZH and EN
- [ ] No soft-lock if all enemies die during levelup UI
- [ ] Portal only after clear
- [ ] Dash does not clip outside room permanently
- [ ] Kill phone call / app pause → resume without soft-lock
- [ ] Save survives kill app in Hub after upgrade
- [ ] 30 min soak: no GC spikes freezing >100ms on mid device
- [ ] Side-by-side video: web vs Unity feel “same game”

---

## 15. Explicit non-goals (v0)

- Pixel-perfect port of Canvas renderer
- Full Battle Pass live seasons
- Server authority / cloud save
- PvP
- UGC editor
- Copying old Revoxel NavMesh corridor FPS systems

---

## 16. Deliverables for handoff package

Give the Unity dev this folder:

```
/handoff
  UNITY_PORT_BRIEF.md          ← this file
  MARKET_PRODUCT_BIBLE.md
  ARCHITECTURE.md              ← old Revoxel autopsy
  REVOXEL-NEON-COMPLETE-CODE.txt
  web-prototype-build/         ← or URL to live preview
  sprites/                     ← hero/enemies PNG
  reference-video/             ← 60–90s capture of web loop
```

**Kickoff message (copy-paste):**

> Port REVOXEL NEON to Unity URP 2D mobile.  
> Source of truth = web prototype + UNITY_PORT_BRIEF.  
> Core: auto-shoot while moving, 3-card ability draft, room clear → portal, hangar meta, 1 free revive, soft mon, ZH/EN.  
> No energy wall. No stop-to-shoot. No god-object controller.  
> Week 1 = vertical slice DoD. Week 2 = content + stubs for ads/IAP/analytics.  
> Match feel first, art second.

---

## 17. Risk register

| Risk | Mitigation |
|------|------------|
| Overbuilding systems | Slice DoD only; abilities in 3 waves |
| Feel weaker than web | Juice checklist mandatory before art polish |
| Balance drift | Side-by-side playtest web vs Unity weekly |
| SDK chaos | Interfaces + mocks until soft-launch |
| Scope creep (BP, seasons) | BP = UI shell only until retention proven |

---

## 18. Contact points in code (for implementers)

| Need | Open first |
|------|------------|
| Phases / loop | `src/game/engine.ts` |
| Stats & ability apply | `src/game/abilities.ts` |
| Save / hangar formulas | `src/game/meta.ts` |
| Shake / hitstop | `src/game/juice.ts` |
| UI flow | `src/game/GameApp.tsx` |
| Types contract | `src/game/types.ts` |

---

*Document version: 1.0 — aligned to REVOXEL NEON web prototype (revoxel-neon-v2 save).*
