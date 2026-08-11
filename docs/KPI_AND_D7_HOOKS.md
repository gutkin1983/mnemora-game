# KPI Dashboard + D7 Hooks — v2.7.0

## KPI (local + Firebase)

| API | Role |
|-----|------|
| `kpiOnSessionStart` | install day, sessions, **D1/D7 return** |
| `kpiOnRunStart` / stage / death / revive | funnel |
| `kpiOnLevelUp` | draft rate |
| `kpiOnBossIntro/Kill` | boss_reach_s1, TTK |
| `kpiOnDailyClaim` / hangar | meta retention |
| `getKpiSnapshot` / **KPI** button on home | soft-launch dashboard |

### Gates shown in UI

- Boss reach S1 ≥ 35%
- Session avg 3–8 min
- Draft/run, revive rate, D1× / D7× counters

### Firebase (when configured)

Events: `session_start`, `day1_return`, `day7_return`, `return_day`, `streak_milestone`, `kpi_snapshot`, plus existing run funnel.

## D7 hooks

| Hook | Behavior |
|------|----------|
| **Day-3 chest** | +120 ₿, +8 ◆, +15 BP XP |
| **Day-7 mega chest** | +320 ₿, +25 ◆, +2 medkits, +40 BP XP |
| **Home daily path** | Progress bar to day 7 + label |
| **Tomorrow power CTA** | Cheapest hangar upgrade → HANGAR |

Milestone flags reset when a new streak starts (streak → 1).
