# Retention Analysis · After Quantum Leap (v3.66.0)

**Date:** 2026-08-09  
**Build:** `3.66.0 quantum-leap` (+ still-active v3.65 future-success hooks)  
**Method:** product model (not live UA) · funnel levers × shipped features · soft-launch gates from Market Bible  

> **Honest caveat:** there is **no real PH/ID/BR D1 yet**. Numbers below are **modeled** from industry hybrid-casual norms + how each leap pillar moves known levers. Treat as **decision ranges**, not financial guarantees.

---

## 1. Snapshot

| | Pre-leap (est.) | Post-leap **base** | Soft gate | Scale target |
|--|----------------:|-------------------:|----------:|-------------:|
| **D1** | 36% | **48%** | ≥40% | ≥45% |
| **D7** | 13% | **16.5%** | ≥15% | ≥18% |
| **D0 session min** | 12 | **17** | ≥18 | ≥25 |
| **Runs / session** | 1.8 | **2.4** | — | ≥2.5 |
| **Echo adopt D0** | 45% | **63%** | — | ≥70% |
| **Death → retry** | 42% | **54%** | — | ≥55% |
| **Home → PLAY CTR** | 55% | **65%** | — | ≥70% |
| **Stage 5 clear (new)** | 48% | **52%** | ≥55% | ≥60% |

**Verdict after leap:**  
- **D1 / D7 gates: PASS (base case)**  
- **Playtime & Stage5: still short of gate**  
→ Soft launch **green on return**, **yellow on depth & mid-run mastery**.

---

## 2. Funnel: where the leap actually hits

```
Install → Home CTA → First run → Echo teach → Feel loop → Death → Retry → Same-day S2 → D1 → Daily race / season → D7
```

| Funnel step | Pre friction | Quantum / Future lever | Expected move |
|-------------|--------------|------------------------|---------------|
| Home → Play | Noise, weak CTA | **HOME_CONVERSION** hero CTA | CTR +8–14pp |
| First 30s | “What do I do?” | Echo onboard + teach msg | Drop −5–10pp |
| First dash | Skill unread | **ECHO_FANTASY** longer ghost + FIRST ECHO | Echo adopt +12–25pp |
| Mid combat | Flat feel | **COMBAT_FEEL ×2** hitstop/trauma | Session +1.5–4 min |
| Multi-kill | No celebration | **COIN_CASCADE** DOUBLE→PENTA | Dopamine / retry + |
| Combo 5+ | No identity | **FLOW_STATE** label + speed | Mastery loop |
| Boss clear | Soft | **BOSS_SPECTACLE** slow-mo | Share / talkability |
| Death screen | Cold | **DEATH_PSYCHOLOGY** ONE MORE RUN | Retry +8–18pp |
| Next day | Weak reason | Daily race + season + D7 chests | D1/D7 + |

---

## 3. Pillar → retention metric map

| Pillar | Primary metric | Secondary | Strength |
|--------|----------------|-----------|----------|
| HOME_CONVERSION | home→play CTR | D0 start rate | High |
| ECHO_FANTASY | echo_use D0 | D1 (USP memory) | **Highest** |
| COMBAT_FEEL_X2 | session_min | runs/session | High |
| DEATH_PSYCHOLOGY | death_retry | same-day S2 | High |
| FLOW + CASCADE | session_min | skill identity | Med |
| BOSS_SPECTACLE | boss_kill rate | D7 talkability | Med |
| ARENA_PRESENCE | polish perception | store ratings | Low–Med |
| Daily race / season (v365) | D1 open | D7 habit | High for D7 |
| Weapon evo play-earned | D3–D7 grind | mon fairness trust | Med |

---

## 4. Three scenarios

| Metric | Conservative | **Base** | Optimistic |
|--------|-------------:|---------:|-----------:|
| D1 | 43% | **48%** | 54% |
| D7 | 15% | **16.5%** | 18.5% |
| D0 min | 15 | **17** | 21 |
| Runs/session | 2.1 | **2.4** | 2.7 |
| Death retry | 50% | **54%** | 60% |

**What would push optimistic:**  
real art polish on first 3 stages · Stage5 clear ≥55% · push/local notifications for daily race · shorter first-death time-to-retry UI.

**What would collapse to conservative:**  
home still noisy on low-end Android · Echo still untaught · death ad/revive wall · CPI creatives that oversell 3D FPS.

---

## 5. Soft-launch gate board

| Gate (Market Bible) | Base post-leap | Status |
|---------------------|---------------:|--------|
| D1 ≥ 40% | ~48% | **YES** |
| D7 ≥ 15% | ~16.5% | **YES (thin)** |
| Playtime D1 ≥ 18 min | ~17 D0 | **NO · −1 min** |
| Stage5 clear ≥ 55% | ~52% | **NO · −3pp** |
| IAP convert D7 ≥ 2% | unproven live | **UNKNOWN** |

**Recommendation:** soft launch **can start** on PH with **retention-first KPI watch**, but ship a **depth pack** (playtime + stage5) in week 1 of soft.

---

## 6. Events to watch (GA4 / Firebase)

Instrument / verify these for post-leap read:

| Event | Why |
|-------|-----|
| `quantum_leap` (`first_echo`, `boss_spectacle`) | leap adoption |
| `echo_use` | USP health |
| `session_start` / `day1_return` / `day7_return` | core retention |
| `run_end` + `death_retry` (if added) | psychology pack |
| `daily_race_submit` | habit D1 |
| `season_boss_win` / `season_cosmetic_claim` | week loop |
| `return_hook_claim` | D1–D7 meta |
| `stage_clear` stage=5 | gate metric |
| `kpi_snapshot` | board |

**Funnels (Explorations):**
1. `first_play` → `echo_use` → `stage_clear` → `day1_return`  
2. `player_death` → `run_start` (same session) → count retry  
3. `session_start` → `daily_race` / `return_hook_claim` → D7  

---

## 7. Cohort hypotheses (for live test)

| Cohort | Hypothesis | Pass if |
|--------|------------|---------|
| New · no Echo | Echo onboard + first dash lifts D1 | D1 ≥45% vs control without onboard |
| Death retry A/B | Quantum death copy vs old | same-session retry ≥+8pp |
| Daily race exposed | Card on home after run 2 | D1 open +3–5pp |
| Low-end Android | Feel multipliers may hurt FPS | crash-free ≥99.5%, session min not − |

---

## 8. Biggest remaining retention leaks

1. **Stage 5 clear ~52%** — mid-run difficulty / teach gap (not juice).  
2. **Playtime still ~17m D0** — need 1 more “why another run” (daily race prominence, hangar goal after run 1).  
3. **D7 thin (16.5%)** — needs **liveops cadence** + notification + true season calendar, not only local flags.  
4. **Art desire on first 60s** — still #1 competitive gap vs A2/SK; affects store→install→D1 quality of traffic.  
5. **No live CPI→D1 closed loop** yet — product model can be right and UA wrong.

---

## 9. What to build next (retention ROI order)

| Priority | Work | Expected lever |
|----------|------|----------------|
| **P0** | Stage 1–5 difficulty / teach pass (clear ≥55%) | Stage5 gate + D1 quality |
| **P0** | Post-death → PLAY AGAIN in <1 tap, no gray frame | Retry + playtime |
| **P1** | Daily race always visible after run ≥1 | D1 habit |
| **P1** | Session goal chip always shows next 2 min action | Runs/session |
| **P2** | Push / local notif: “Daily seed race live” | D1/D7 |
| **P2** | 1 production art room (stage 1) | Install quality + D1 |

---

## 10. One-line executive read

> After Quantum Leap, **MNEMORA models as soft-launch viable on D1/D7**, with **feel + Echo + death retry** doing the heavy lift; **playtime and Stage5 clear still miss gates** and will cap scale until a short depth pack lands.

**Not proven until:** 7–14 days PH soft with ≥5–10k installs and Firebase `day1_return` / `day7_return` filled.
