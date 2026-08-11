# Soft-launch tickets — REVOXEL NEON

**Version target:** 3.13.x  
**Board status:** T1–T6 implemented in code this sprint · T7–T12 ops/device

---

## Epic A — USP execution (player-facing)

| ID | Title | Priority | Estimate | Acceptance | Status |
|----|-------|----------|----------|------------|--------|
| **T1** | Death share **image** card | P0 | S | Share/copy produces PNG card (grade, killer, tip, stage) | **DONE** |
| **T2** | Early scenario **novelty force** | P0 | S | First 10 combat stages use ≥3 distinct non-boss/treasure rules | **DONE** |
| **T3** | Hero weapon **secondary FX** (4 guns) | P0 | M | Rail/Cryo/Shotgun/Thunder have distinct muzzle/secondary on fire | **DONE** |
| **T4** | Soft-launch analytics events | P0 | S | `death_share`, `scenario_enter`, `weapon_swap`, `soft_kpi` emitted | **DONE** |
| T5 | Boss trailer juice | P1 | S | Boss intro has longer readable plate + pulse | partial (existing + tip) |
| T6 | Soft readiness panel (dev) | P1 | S | Home/debug shows mon+analytics checklist | **DONE** |

## Epic B — Soft ops (device / store) — team outside agent

| ID | Title | Priority | Owner | Acceptance |
|----|-------|----------|-------|------------|
| **T7** | TestFlight build | P0 | iOS dev | 5 devices, 0 crash in 20 sessions |
| **T8** | Play internal track | P0 | Android dev | same |
| **T9** | AdMob production units | P0 | Mon | Rewarded revive real fill iOS+Android |
| **T10** | IAP production SKUs | P0 | Mon | 1 purchase + restore |
| **T11** | Firebase prod project | P0 | Data | Events in DebugView from device |
| **T12** | Store listing soft geo | P0 | PM | Icon, 6 screenshots, privacy, 1 country |

## Epic C — Next after soft data

| ID | Title | Priority |
|----|-------|----------|
| T13 | Balance pass from live weapon pick rates | P1 |
| T14 | Art pass for screenshots | P1 |
| T15 | Boss Drill mode | P2 |

---

## Implementation map (this sprint)

| Ticket | Code |
|--------|------|
| T1 | `src/game/deathShareCard.ts`, `GameApp.shareDeathRecap` |
| T2 | `scenarios.ts` `pickScenario` early rotation |
| T3 | `engine.ts` `firePlayer` weapon secondary bursts |
| T4 | `analytics/events.ts` + track calls |
| T6 | `storeReadiness` / home soft checklist chip |

---

## Definition of soft-launch ready

All **T1–T4** green in QA **and** **T7–T12** green on devices.
