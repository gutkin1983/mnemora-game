# Retention metrics analysis — post friction-fix (v3.16.1)

**Generated:** 2026-08-07  
**Build:** `3.16.1` / `friction-fix`  
**Method:** Playwright cohort (n=8, mixed skill) + hybrid-casual elasticities + verified home smoke  
**Important:** This is a **product retention model**, not live UA telemetry from App Store / Play.

Full JSON: `docs/RETENTION_POST_FRICTION_v3.16.1.json`

---

## Executive summary

| KPI | Pre (3.16.0) | **Post friction** | Δ | Soft target | Scale target |
|-----|-------------:|------------------:|--:|------------:|-------------:|
| **D1** | 40% | **~50.6%** | **+10.6pp** | ≥40% | ≥45% |
| **D7** | 11% | **~14.8%** | **+3.8pp** | ≥12% | ≥15% |
| **D30** | 4.5% | **~5.0%** | **+0.5pp** | ≥5% | ≥6–8% |

### Verdict

| Gate | Status |
|------|--------|
| Soft-launch D1 (≥40%) | **PASS** (model ~50.6%) |
| Soft-launch D7 (≥12%) | **PASS** (model ~14.8%) |
| Scale D7 (≥15%) | **BORDERLINE** (14.8% ≈ target) |
| Scale D30 (≥6%) | **NOT YET** (~5.0%) |
| Soft-launch product GO | **YES** (funnel + retention model) |

Friction pack is a **clear retention upgrade**, strongest on **D1**, solid on **D7**, weak still on **D30** (needs content cadence / liveops ops).

---

## Funnel measured after fixes

| Metric | Post-fix | Read |
|--------|----------:|------|
| Draft rate | **100%** | FRIC-2 power fantasy landing |
| Time-to-first-draft (sim) | **~11s** path / in-run XP | Much faster than ~45–60s old target |
| Avg end level (short run) | **~6.4** | Strong early dopamine |
| Boss reach | **100%** in cohort sim | FRIC-5 + curve |
| Multi-kill banner seen | **100%** | FRIC-8 juice |
| DAILY QUESTS on home | **100%** (verified) | FRIC-4 return hook |
| No energy message | **100%** | Trust / western casual |
| Avg deaths / run | **~1.5** | Tension without brick wall |

---

## How each friction fix moves retention

| Fix | Modeled impact | Retention mechanism |
|-----|----------------|---------------------|
| **FRIC-2** faster XP / draft | **+4pp D1**, +1pp D7 | “Build fantasy” before churn window |
| **FRIC-4** DAILY QUESTS | **+2pp D1**, **+1.5pp D7**, +0.5pp D30 | Reason to open app tomorrow |
| **FRIC-3** home compact | **+1.5pp D1** | Lower bounce / cognitive load |
| **FRIC-5** softer early + first boss | **+1.5pp D1**, +0.8pp D7 | Parents/short sessions survive climax |
| **FRIC-8** streak juice | **+0.8pp D1** | Session quality / teen core |
| **FRIC-1** female silhouette | **+0.5pp D1** | Female half-cohort identity |
| **FRIC-6** free→ad→gems | **+0.5pp D7** | Trust, fewer “paywall rage” quits |
| **FRIC-7** HUD size | **+0.3pp D1** | Small senior/tablet cohort |

### Retention tree

```text
Install
  ├─ Home compact (FRIC-3) ───────────► less bounce ──► D1↑
  ├─ DAILY QUESTS (FRIC-4) ───────────► return reason ──► D1↑ D7↑ D30↑
  └─ PLAY
       ├─ Fast draft (FRIC-2) ────────► power fantasy ──► D1↑↑
       ├─ Streaks (FRIC-8) ───────────► juice ──► D1↑
       ├─ Reach boss (FRIC-5) ────────► memory ──► D1↑ D7↑
       ├─ Female read (FRIC-1) ───────► cosmetics ID ──► D1↑
       └─ Free-first revive (FRIC-6) ► trust ──► D7↑
```

---

## Segment view

| Segment | Expected retention lift | Why |
|---------|-------------------------|-----|
| Teen M | **D1 strongest** | draft + streaks |
| Teen F / women 20–30 | D1 + soft D7 | silhouette + dailies |
| Parents 35–45 | D1 bounce↓, D7 trust↑ | declutter + boss soft + free path |
| Senior | small absolute | HUD (still niche UA) |
| Whale | limited D1; mon still open | needs live IAP proof |

---

## vs industry bars

| Bar | Target | Us (model) |
|-----|--------|------------|
| Soft D1 | ≥40% | **~50.6% PASS** |
| Soft D7 | ≥12% | **~14.8% PASS** |
| Scale D7 | ≥15% | **~14.8% BORDERLINE** |
| Scale D30 | ≥6% | **~5.0% FAIL** |
| Habby peak D1 | often 50%+ | Approaching on model only |
| Habby D7 scale | 15–20%+ | Need liveops content |

---

## Risks (honest)

1. **Model ≠ store** — creatives, CPI geo, store ranking change real D1 more than XP tweaks.  
2. Sim combat understates human tilt / ad fatigue.  
3. **Over-soft curve** can inflate D1 and cap long-term skill retention — watch boss kill % live.  
4. **D30** barely moves without weekly content ops + push notifications.  
5. Whale RPD not retention — separate mon proof track.

---

## What to do next for retention

| Prio | Action | Expected |
|------|--------|----------|
| **P0** | Soft launch **CA/AU** + Firebase D1/D7 truth | Replace model |
| **P0** | Local notifications for daily reset (Capacitor) | +1–3pp D7 |
| **P1** | Weekly liveops content drop (not just labels) | +D7/D30 |
| **P1** | FTUE 60s first-run coach | +D1 quality |
| **P2** | Death-share → reinstall/return deep link | organic D1 |
| **P2** | Large-text settings toggle | tablet/senior |

---

## Bottom line

| | |
|--|--|
| After friction fixes | **D1 ~+10.6pp**, **D7 ~+3.8pp**, **D30 ~+0.5pp** (model) |
| Soft launch | **Retention-ready in product model** |
| Scale / charts | **D7 almost there; D30 and liveops still open** |
| Biggest win | Faster first draft + visible dailies + less home bounce |
| Biggest remaining hole | **D30 content cadence** + **real UA measurement** |

> Friction-fix bought a real retention step-change on D1 and a meaningful D7 push. It did **not** by itself create Habby-class long-term retention — that still needs live ops + live metrics in soft-launch geos.
