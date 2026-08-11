# A/B Test Metrics Analysis · MNEMORA v3.67.0

**Context:** post Quantum Leap (feel/Echo/death) + Retention Leak Pack (stage ease, one-tap death, daily race, session goal).  
**Status:** design + decision framework. Live Firebase/GA4 required for real winners.

---

## 1. What “A/B metrics” means here

| Layer | Question | Example metrics |
|-------|----------|-----------------|
| **Primary (ship/kill)** | Did we move the business goal? | D1, D7, Stage5 clear |
| **Secondary (why it moved)** | Did the mechanism work? | echo_use, death_retry, race_start |
| **Guardrails (don’t break)** | Did we hurt quality or mon ethics? | crash-free, session_min floor, IAP only cosmetics, rage quit |
| **Diagnostic** | Where in funnel? | home→play CTR, FTUE complete, boss_reach |

**Rule:** one primary per experiment. Secondaries explain. Guardrails can veto a “win”.

---

## 2. Metric dictionary (use these names)

### Lifecycle / retention
| Metric | Definition | Event / formula |
|--------|------------|-----------------|
| **D1** | Users with session on day 1 after install day | `day1_return` / installs |
| **D7** | Session on day 7 | `day7_return` / installs |
| **D0 session min** | Median minutes day 0 | sum session_length / users |
| **Runs / D0 session** | Runs started day 0 | `run_start` count / users |
| **Same-day S2** | ≥2 sessions install day | `session_start` ≥2 |

### Core loop / product
| Metric | Definition | Event |
|--------|------------|-------|
| **home→play CTR** | Play from home / home views | UI + `first_play` / `run_start` |
| **echo_adopt D0** | ≥1 `echo_use` day 0 | `echo_use` |
| **death_retry** | `run_start` within 120s of death same session | death → run_start |
| **stage5_clear** | Clear stage 5 / users who reached stage 1 | `stage_clear` stage=5 |
| **boss_reach_s1** | `boss_intro` ever / D0 starters | `boss_intro` |
| **race_start_rate** | Daily race mode start / eligible users | `run_start` mode=daily |
| **session_goal_tap** | Taps on NEXT 2 MIN | `retention_leak` id=session_goal_tap |

### Monetization (guardrails first)
| Metric | Definition |
|--------|------------|
| **iap_view_rate** | shop/iap views / DAU |
| **iap_convert D7** | first_purchase / installs by D7 |
| **fair_flag** | no power IAP path used (should stay 0) |
| **ad_opt_in** | rewarded ads not forced |

### Quality guardrails
| Metric | Fail if |
|--------|---------|
| Crash-free sessions | < 99.5% |
| ANR / freeze reports | spike >2× control |
| p95 frame time mobile | >22ms sustained combat |
| Negative review velocity | “too easy / paywall / broken” cluster |

---

## 3. Priority experiment board (run in this order)

### EXP-A · Death one-tap (P0)
| | |
|--|--|
| **Control** | Long death cam + old CTA |
| **Treatment** | 0.35s cam + PLAY AGAIN / ONE TAP (v3.67) |
| **Primary** | death_retry rate |
| **Secondary** | runs/session, D0 session min, D1 |
| **Guardrail** | revive offer still shown when available; no accidental double-charge |
| **Success** | death_retry **+8pp** absolute, D1 **≥ +1pp** or neutral |
| **Kill** | death_retry flat AND session min −10% |

### EXP-B · Stage 1–5 ease curve (P0)
| | |
|--|--|
| **Control** | Pre-leak HP/spawn/incoming |
| **Treatment** | earlyStageHp/Incoming/Spawn muls + teach |
| **Primary** | stage5_clear among new users |
| **Secondary** | boss_reach, median stage at death, session min |
| **Guardrail** | “too easy” survey / early churn after stage 5 (boredom) |
| **Success** | stage5_clear **≥55%** and not below control D1 |
| **Kill** | stage5 +8pp but D1 −2pp (easy → empty) |

### EXP-C · Echo fantasy teach (Quantum)
| | |
|--|--|
| **Control** | No forced first-dash message / shorter ghost |
| **Treatment** | firstDashLifeMul + FIRST ECHO + onboard |
| **Primary** | echo_adopt D0 |
| **Secondary** | stage_clear rate, D1 |
| **Guardrail** | tutorial skip rate, annoyance (skip onboard) |
| **Success** | echo_adopt **+15pp**, D1 **+2pp** |
| **Kill** | adopt up, D1 flat, skip >40% |

### EXP-D · Home conversion CTA (Quantum)
| | |
|--|--|
| **Control** | Classic PLAY dock only |
| **Treatment** | Quantum hero CTA card |
| **Primary** | home→play CTR (first 24h) |
| **Secondary** | time-to-first-run, D0 runs |
| **Guardrail** | shop CTR not crushed >−30% |
| **Success** | CTR **+8pp**, first_play latency −20% |
| **Kill** | CTR up but FTUE complete −5pp (wrong users rushing) |

### EXP-E · Daily race surface (P1/P2)
| | |
|--|--|
| **Control** | Race hidden until later / no remind |
| **Treatment** | Race after run≥1 + remind modal 1×/day |
| **Primary** | D1 (eligible cohort run≥1) |
| **Secondary** | race_start_rate, day1_return among racers |
| **Guardrail** | modal dismiss rate; rage if blocking PLAY |
| **Success** | D1 **+2–3pp** on exposed cohort |
| **Kill** | race_start + but D1 flat; dismiss >70% |

### EXP-F · Session goal 2-min (P1)
| | |
|--|--|
| **Control** | Old session chip or none |
| **Treatment** | NEXT 2 MIN tappable goal |
| **Primary** | runs/session |
| **Secondary** | session_goal_tap, session min |
| **Guardrail** | no increase in failed quick-quit <30s runs >+20% |
| **Success** | runs/session **+0.25** |
| **Kill** | taps high, runs flat (dead end UX) |

---

## 4. Sample size (rough, power 80%, α=0.05)

Assume baseline D1 = 40%, death_retry = 50%, stage5 = 50%.

| Primary metric | MDE (min lift) | Users / arm (approx) | Days @ 2k installs/day |
|----------------|---------------:|---------------------:|-----------------------:|
| D1 40% → 43% (+3pp) | 3pp | ~4,200 | ~5 days (2 arms) |
| D1 40% → 42% (+2pp) | 2pp | ~9,500 | ~10 days |
| death_retry 50%→58% | 8pp | ~600 | ~1–2 days |
| stage5 50%→55% | 5pp | ~1,600 | ~2–3 days |
| echo_adopt 45%→60% | 15pp | ~170 | <1 day |
| home CTR 55%→63% | 8pp | ~600 | ~1–2 days |

**Soft launch PH reality:** start with **EXP-A / B / C** (large effects, smaller N). Hold D1/D7 “thin” experiments until ≥5–10k installs.

---

## 5. Decision matrix (how to call a test)

```
IF primary WIN and guardrails PASS → ship treatment, bake into default
IF primary WIN and guardrail FAIL → do not ship; redesign
IF primary FLAT and secondary WIN → extend runtime or refine metric
IF primary LOSE → kill, keep control
IF both arms crash-free fail → stop traffic, hotfix
```

**Bayesian optional:** ship if P(treatment > control) > 95% on primary and P(guardrail harm) < 10%.

---

## 6. Funnel read (don’t only look at D1)

```
Install
  → home_view → play_tap          [EXP-D]
  → first_play → echo_use         [EXP-C]
  → stage_clear 1..5              [EXP-B]
  → death → retry                 [EXP-A]
  → race_start / session_goal     [EXP-E/F]
  → day1_return → day7_return
```

**Interaction warning:** running A+B+E together confounds D1.  
**Schedule:** sequential or mutually exclusive 50/50 arms with `ab_arm` user property.

---

## 7. Instrumentation checklist

| Need | How |
|------|-----|
| User prop `ab_arm` | `control` / `treat_death` / `treat_ease` … |
| User prop `build` | `3.67.0` |
| Event params | stage, mode, weapon, market |
| Conversions ON | first_play, echo_use, day1_return, day7_return, stage_clear (optional) |
| Custom | `retention_leak`, `quantum_leap` already tracked |
| Death retry | derive in BQ: death timestamp → next run_start ≤120s |

**GA4 Exploration recipes**
1. Free-form: arm × day1_return  
2. Funnel: first_play → echo_use → stage_clear → day1_return by arm  
3. Path: player_death → run_start (same session)

---

## 8. Pre-registered expectations (post v3.67 model)

| Experiment | Expected primary move | Confidence |
|------------|----------------------|------------|
| Death one-tap | death_retry +8–12pp | High |
| Stage ease | stage5_clear +4–6pp | Med–High |
| Echo fantasy | echo_adopt +15pp, D1 +2pp | Med |
| Home CTA | CTR +8pp | Med |
| Daily race | D1 +2pp (exposed) | Med |
| Session goal | runs/session +0.2–0.4 | Med |

**Combined if all ship without conflict (model, not additive linear):**  
D1 ~48–50% band holds; stage5 crosses 55%; playtime reaches ~18m.

---

## 9. Anti-patterns (common false wins)

1. **Winning CTR, losing D1** — better bait, worse product  
2. **Winning stage5 by making game trivial** — D7 collapses later  
3. **Winning echo_adopt with unskippable wall** — store reviews tank  
4. **Multiple overlapping treatments** — can’t attribute  
5. **Stopping at p<0.05 on day 1** — novelty bias; prefer full D1 cohort mature  
6. **Ignoring market mix** — PH vs US D1 not comparable without stratify  

---

## 10. Recommended 14-day soft A/B calendar

| Day | Action |
|----:|--------|
| 0 | Freeze build 3.67; enable ab_arm; verify DebugView |
| 1–3 | EXP-A death one-tap (fast metric) |
| 3–7 | EXP-B stage ease (need stage5 volume) |
| 5–10 | EXP-C echo (overlap OK if orthogonal arms) |
| 8–14 | EXP-E race on 50% of users with run≥1 |
| 14 | Read D1 mature; decide bake list |
| 21 | First D7 read (directional only if N small) |

---

## 11. Executive one-liner

> Measure **mechanism metrics** (echo, death_retry, stage5) first — they resolve in 1–3 days; use **D1/D7** as ship gates for packs that already win mechanisms; never ship a D1 “win” that fails crash, fairness, or “too easy” guardrails.

**No live A/B winner yet** until PH traffic + `ab_arm` is on. This doc is the scorecard to run them cleanly.
