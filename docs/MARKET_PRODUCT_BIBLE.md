# REVOXEL NEON — Market Product Bible
## Target: Top-chart hybridcasual · ≥ $1M / month potential

> Design source of truth for Unity production. Web prototype proves the loop.

---

## 1. Market reality (2025–2026)

| Title | Publisher | Signal |
|---|---|---|
| Survivor.io | HABBY | ~$5–6M / mo years after launch; LTV led by CN/KR |
| Archero 2 | HABBY | $175M+ gross first year; launch spikes $8M / 10d |
| Capybara Go! | HABBY | ~$19M / mo peak |
| Archero 1 | HABBY | Still monetizes years later |

**Genre truth:** hybridcasual = *one-finger combat* + *midcore meta depth* + *soft→hard monetization ladder*.  
HABBY 2025 portfolio revenue ≈ **$263M**. Formula is proven, not experimental.

**Geo ARPU hierarchy (typical):** KR > JP/TW > CN > US > SEA volume.  
Ship creatives for SEA soft-launch, monetize hard on KR/JP/US.

---

## 2. Why Revoxel failed (product autopsy)

1. Control model = stop-to-shoot (fights Archero muscle memory).
2. Energy wall before fun.
3. Corridor levels, not room puzzles.
4. ASO sold FPS; gameplay sold Archero.
5. Meta systems (BP, shop, forge) before sticky core.
6. Incomplete passives → incomplete power fantasy.
7. God-object architecture → slow content iteration.

---

## 3. Product pillars (non-negotiable)

### P0 — First 60 seconds
Kill → Level-up card → Room clear → Portal.  
No energy. No loading maze. ZH-first. Auto-fire while moving.

### P1 — Session loop (3–8 min)
Room combat → loot rain → ability draft → portal → boss every 5 → run summary.

### P2 — Day loop (retention)
Permanent hangar upgrades · daily login streak · battle-pass XP · "one more run" after death.

### P3 — Monetization ladder (soft first)
1. Free revive ×1 / run  
2. Optional reward ad (+50% coins, free upgrade) — never blocks progress  
3. Cosmetics / skins  
4. Battle pass (cosmetics-first season)  
5. Whale packs only after stage 10+ FTUE  

**Hard rule:** no energy gate in first 5 sessions / until stage 10.

---

## 4. Competitive frame

| | Archero 2 | Survivor.io | **REVOXEL NEON** |
|---|---|---|---|
| Structure | Room clear | Arena waves | Room clear + cyber cover |
| Aim | Auto while move | Auto | Auto while move |
| Fantasy | Fantasy archer | Zombie survivor | **Neon cyber voxel** |
| Differentiator | — | — | Voxel identity + orbit builds + Asia neon juice |

Positioning line (ASO):  
**「单手自动射击 · 能力构筑 · 霓虹清房」** / One-thumb auto-aim roguelite arcade.

Drop: pixelgun, FPS, energy wall.

---

## 5. KPI targets (soft launch → global)

| Metric | Soft launch gate | Scale target |
|---|---|---|
| D1 retention | ≥ 40% | ≥ 45% |
| D7 | ≥ 15% | ≥ 18% |
| Playtime / D1 | ≥ 18 min | ≥ 25 min |
| Stage 5 clear rate (new) | ≥ 55% | ≥ 60% |
| IAP convert D7 | ≥ 2% | ≥ 3.5% |
| Ad ARPU (non-IAP) | ≥ $0.04 | ≥ $0.08 |
| Blended LTV D30 | ≥ $0.80 | ≥ $1.50 (KR higher) |

**$1M / mo math (illustrative):**  
100k DAU × $0.35 ARPDAU ≈ $1.05M.  
Achievable with hybridcasual if D1/D7 hold and creatives scale CPI.

---

## 6. Content roadmap (Unity)

- **Launch:** 4 chapters × 10 stages, 25 abilities, 6 enemy kinds, 4 bosses
- **M1:** hangar gear slots, 3 skins, daily dungeon
- **M2:** Sky-tower endless, season BP, events
- **M3:** new chapter / weapon class every 6–8 weeks

---

## 7. Unity module map

```
App
 ├─ Meta: Home, Hangar, Shop, BP, Daily
 └─ Run
     ├─ RunController (FSM)
     ├─ PlayerMotor + AutoCombat
     ├─ AbilitySystem (SO + stacks + tags)
     ├─ RoomDirector (handcrafted rooms)
     ├─ EnemyBrain (seek / kite / turret / boss)
     ├─ Juice (shake trauma², hitstop, floaters, pool)
     └─ EconomyRun → bank on summary
```

---

## 8. Prototype = design SOFT

Browser **REVOXEL NEON** implements P0–P3 demo systems:  
auto combat, draft, rooms, bosses, free revive, hangar meta, daily, soft ad reward, ZH/EN.

Use for stakeholder demos + balance feel. Production = Unity rebuild, not port of canvas code.
