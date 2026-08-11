# REVOXEL NEON — Retention Metrics Analysis

**Build:** v2.6.0 (`p2-playtest-ux`)  
**Genre:** hybridcasual auto-shoot roguelite (Archero-class)  
**Date:** 2026-08-06  
**Nature of data:** *modeled + design-gate estimates* — **no live cohort yet** (web preview ≠ production D1). Treat numbers as planning ranges, not measured KPI.

---

## 1. What “retention” means here

| Metric | Definition we use | Why it matters |
|--------|-------------------|----------------|
| **D1** | % users who open app again on calendar day after install | First product-market filter; UA break-even |
| **D3** | Return on day 3 | Habit forming; meta “pull” |
| **D7** | Return on day 7 | Soft-launch GO for paid UA |
| **D14 / D30** | Week-2 / month | Liveops + content depth |
| **Session length** | Median minutes / session | Ad inventory + engagement quality |
| **Sessions / D1 user** | How often D1 returners play that day | Stickiness inside day |
| **Boss reach S1** | % of first sessions that see stage-5 boss intro | “Promise kept” climax |
| **Tutorial complete** | % reaching `tutorial_complete` (first boss) | FTUE quality |
| **Day-1 run count** | Runs started on install day | Loop clarity |

**Product targets (from `config.ts`):**

```
D1 ≥ 40% · D7 ≥ 15% · session 3–8 min · boss reach session-1 ≥ 35%
```

---

## 2. Market benchmarks (hybridcasual / Archero-like)

| Segment | D1 | D7 | D30 | Notes |
|---------|---:|---:|----:|-------|
| Median hypercasual | 28–35% | 5–8% | 1–2% | High volume, low retention |
| **Strong hybridcasual soft launch** | **38–45%** | **12–18%** | **4–7%** | Archero / Survivor class |
| Top chart hybrid | 45–55%+ | 18–25% | 8–12% | Content + liveops + brand |
| **Our design bar** | **≥40%** | **≥15%** | **≥6% (stretch)** | Soft countries → scale UA |

Sources of truth for planning: Sensor Tower / public postmortems for Archero 2, Survivor.io, Vampire Survivors-likes; Habby-style meta (hangar + BP + daily).

---

## 3. Retention stack in REVOXEL NEON (what actually pulls return)

```mermaid
flowchart LR
  Install --> FTUE[FTUE move/fight/draft]
  FTUE --> Draft[Power cores]
  Draft --> Rooms[Room clear loop]
  Rooms --> Boss[Boss stage 5]
  Boss --> Meta[Hangar / BP / skins]
  Meta --> Daily[Daily streak]
  Daily --> Weekly[Weekly MOD]
  Weekly --> Return[D1 / D7 open]
  Rooms --> Death[Death + free/ad revive]
  Death --> Rooms
```

| Lever | Implemented? | Retention role | Strength (0–5) |
|-------|--------------|----------------|---------------:|
| One-thumb combat literacy | Yes | Reduces D0 churn | **5** |
| Draft / level-up | Yes (P0 faster S1) | Dopamine / skill fantasy | **4** |
| Boss every 5 + home goal | Yes (P1) | Session goal | **4** |
| Free play (no energy) | Yes | Removes artificial D1 kill | **5** |
| Free + ad revive | Yes | Converts death → second chance | **4** |
| Hangar permanent power | Yes | D3–D7 “one more upgrade” | **3** |
| Battle Pass 20 tiers | Yes (partial honesty) | Week-long schedule | **3** |
| Daily streak celebration | Yes (P2) | Calendar habit | **3** |
| Weekly MOD | Yes | Liveops signal | **3** |
| Female/male skins desire | Partial (P0–P2) | Cosmetic return | **2–3** |
| Social / friends / share | Share card only | Viral D1 weak | **1** |
| Season content drops | Labels > content | D14 vacuum risk | **2** |
| Push notifications | Not proven in web | D1–D7 lift 3–8pp | **0** |
| Real AdMob/Firebase cohorts | Hooked, not proven live | Measurement | **1** |

---

## 4. Instrumented funnel (events already in code)

From `AnalyticsEvents` + engine hooks:

| Funnel step | Event | Gate for retention |
|-------------|-------|--------------------|
| Open | `app_open` / `session_start` | Denominator |
| Start run | `run_start` | Loop entry |
| First draft | `ability_pick` / `level_up` | Early dopamine |
| Stage clear | `stage_clear` / `stage_enter` | Progress |
| Death | `player_death` | Friction point |
| Revive | `revive` | Recovery |
| Boss | `boss_intro` / `boss_kill` + TTK | Climax |
| Tutorial done | `tutorial_complete` | FTUE success |
| Run end | `run_end` | Session closure |
| Meta | `hangar_upgrade`, `skin_unlock`, `daily_claim` | Return reasons |
| Mon | `ad_*`, `iap_*` | ARPDAU (not D1 but quality of D7) |

**Missing / weak for true retention science:**

| Gap | Why it hurts |
|-----|----------------|
| No server-side cohort D1/D7 dashboard yet | Only local `kpiDash` + Firebase when configured |
| No `session_end` with duration always | Session length estimate noisy |
| No push open / campaign attribution | Can’t split organic vs UA D1 |
| No “return reason” survey | Can’t know hangar vs daily vs FOMO |
| Share card is clipboard only | No viral K-factor |

---

## 5. Modeled D0 session (install day)

Assumptions: soft-country web/native hybridcasual, P0–P2 UX live, no paid UA spike, English.

| Step | Expected conversion (of installs) | Churn reason if fail |
|------|----------------------------------:|----------------------|
| App open → title understood | 90–95% | Blank title (fixed P0) |
| Title → first PLAY | 70–80% | Privacy friction (improved P0) |
| PLAY → first draft | **75–85%** of players | Stage-1 XP (improved P0) |
| Draft → stage 2 clear | 55–65% | Difficulty / boredom |
| Stage 2 → stage 5 boss intro | **30–40%** | Time / death / quit |
| Boss intro → boss kill | 50–60% of intros | TTK / skill |
| Run end → hangar/shop visit | 25–35% | Meta not loud enough |
| Install → daily claim same day | 15–25% | Habit not formed yet |

**Modeled install-day engagement:**

| KPI | Target | Model now | Confidence |
|-----|-------:|----------:|------------|
| Median session length | 3–8 min | **4–6 min** | Medium |
| Runs / install day | ≥1.3 | **1.2–1.6** | Medium |
| Boss reach S1 | ≥35% | **32–40%** | Medium |
| Tutorial complete | ≥30% | **28–38%** | Medium |
| ≥1 level-up S1 | ≥70% | **75–85%** (P0) | High |

---

## 6. Modeled retention curves (honest ranges)

### 6.1 Base case (current product, soft countries, organic/low CPI)

| Day | Low | Mid | High | Comment |
|----:|----:|----:|-----:|---------|
| **D1** | 28% | **34%** | 40% | Loop strong; beauty/meta still weak for women/teens |
| **D3** | 16% | **20%** | 25% | Hangar + daily start to matter |
| **D7** | 9% | **12%** | 16% | Below UA-scale bar unless liveops hits |
| **D14** | 5% | **7%** | 10% | Content recycle risk |
| **D30** | 2% | **3.5%** | 5% | Needs seasons as real content |

**Verdict vs targets:**  
- D1 mid **34%** vs target **40%** → **short ~6pp**  
- D7 mid **12%** vs target **15%** → **short ~3pp**  
- Not “broken”; not “chart-ready for paid UA”.

### 6.2 With P0–P2 fully felt + soft launch polish (next 2–4 weeks)

| Day | Mid estimate | Driver |
|----:|-------------:|--------|
| D1 | **38–42%** | Fast draft + boss goal + lighter FTUE + gender identity |
| D7 | **14–17%** | Streak party + BP honesty + weekly MOD real buffs |
| D30 | **4–6%** | Only if 1 content drop / 2 weeks |

### 6.3 Persona-weighted D1 (from playtest scores)

| Persona | Playtest UX | Implied D1 contribution |
|---------|------------:|-------------------------|
| Dad hybrid 35–45 | 7.2 | **Strong** (~D1 friendly) |
| Teen power M | 6.5 | Medium |
| Casual F 25 | 5.8 | Weak (skins) |
| Aesthetic F 13 | 5.2 | Weak (title/beauty) |
| Whale 30 | 6.0 | Medium (return for BP if desire) |
| Senior tablet | 6.8 | Medium–strong if simple HUD |

Mix skews **male hybridcasual** → D1 can hit 40% **if UA targets that audience**; broad UA will dilute D1.

---

## 7. Drivers & killers (diagnostic matrix)

### What lifts D1 (priority order)

| Rank | Driver | Status | Est. D1 lift |
|-----:|--------|--------|-------------:|
| 1 | First draft < 60s | Done P0 | +2–4pp |
| 2 | Boss goal visible day 0 | Done P1 | +1–3pp |
| 3 | Death → free revive obvious | Done Phase 0 | +2–3pp |
| 4 | Gender/identity first session | Partial P0–P2 | +1–2pp (F/teen) |
| 5 | Push / re-engagement | **Missing** | +3–6pp |
| 6 | Title/ASO icon quality | Partial | +1–2pp (store) |

### What kills D1

| Killer | Risk now |
|--------|----------|
| First room too long / unfair death | **Lowered** (P0) |
| Empty title / no hero | **Lowered** (P0 poster) |
| Privacy wall | **Lowered** (bottom sheet) |
| Tutorial spam after clear | **Lowered** (P2 light coach) |
| “Nothing to do tomorrow” | **Still medium** (meta goals soft) |
| Crashes / black screen | **Low** in playtests |

### What lifts D7

| Rank | Driver | Status | Est. D7 lift |
|-----:|--------|--------|-------------:|
| 1 | Daily streak that feels good | Done P2 | +1–2pp |
| 2 | Hangar power gap vs next run | Partial | +1–2pp |
| 3 | BP weekly schedule | Partial | +1–2pp |
| 4 | Weekly MOD real gameplay change | Partial | +1pp |
| 5 | New boss/chapter content | Thin | +2–4pp if shipped |
| 6 | Social / clan / async | Missing | +1–3pp later |

### What kills D7

| Killer | Risk |
|--------|------|
| Same 4 bosses forever | **High by week 2** |
| BP rewards not felt | Medium |
| No reason to open without push | **High** |
| Mon spam erodes trust | Medium if ads aggressive |

---

## 8. Session economy (retention quality, not just return rate)

| Metric | Healthy hybrid | REVOXEL model |
|--------|----------------|---------------|
| Minutes / session | 4–8 | 4–6 |
| Stages / run | 3–8 | 3–6 typical |
| Death → revive rate | 20–40% of deaths | Design allows free+ad |
| Ad rewards / D1 user | 1–3 | Depends native AdMob |
| Meta actions / D1 | ≥0.5 hangar or BP | Stretch |
| Quit after first death (no revive) | <25% | Watch in Firebase |

**Good retention is not only “came back”** — it’s **came back and played a full loop**.  
Track: `session_start` → `run_start` → `stage_clear` count ≥2 on D1 return.

---

## 9. Soft-launch GO / NO-GO gates (retention-only)

| Gate | Metric | GO | Conditional | NO-GO |
|------|--------|----|-------------|-------|
| Core | D1 | ≥40% | 35–39% | <32% |
| Core | D7 | ≥15% | 12–14% | <10% |
| Climax | Boss reach S1 | ≥35% | 28–34% | <25% |
| FTUE | Tutorial complete | ≥30% | 22–29% | <18% |
| Session | p50 session min | 3–8 | 2.5–3 | <2 or >12 (boredom/grind) |
| Stability | Crash-free sessions | ≥99% | 97–99% | <97% |

**Current honest call:**  
**Conditional soft launch (web / soft countries)** — instrument cohorts first; **do not scale paid UA** until D1 mid ≥38% and D7 ≥14% on 1k+ installs.

---

## 10. 30-day retention plan (what to ship for metrics)

### Week 1 — measurement + D1 close

1. Production Firebase + BigQuery export of event funnel  
2. Dashboard: D1, boss reach, draft rate, death→revive  
3. Push: “Boss ready · free revive waiting” (native)  
4. Validate stage-1 clear time p50 ≤ 90s in live data  

### Week 2 — D7 hooks

5. Daily streak rewards scale visibly (day 3 / 7 chests)  
6. Hangar “next unlock in 1 upgrade” CTA on home  
7. BP free track grants felt items (already partial)  
8. One new scenario pack (3 rooms) — content freshness  

### Week 3–4 — D14 survival

9. New boss or chapter node  
10. Weekly MOD that changes combat (swarm week already scaffold)  
11. Optional async leaderboard (no full multiplayer)  
12. Re-run persona playtest → target UX ≥7.2 average  

---

## 11. Revenue link (retention → $)

Rough hybridcasual model (illustrative):

```
MAU ≈ DAU / (1/D30_approx) ... better: DAU = installs × D1-ish pool

ARPDAU hybrid soft: $0.04–0.12 (ads + IAP mix)
If D1=40%, D7=15%, healthy DAU growth:
  100k installs/mo organic-ish → DAU ~8–15k mid funnel
  Revenue ~ $12k–$45k/mo (not $1M)
```

**$1M/mo requires:**  
chart-level retention **and** UA scale **and** ARPDAU ≥~$0.15–0.25 — code alone does not unlock this (as `config.ts` states).

Retention is the **enabler**; UA + mon convert it to revenue.

---

## 12. Executive summary

| Question | Answer |
|----------|--------|
| Is the core loop retention-capable? | **Yes** — auto-shoot + draft + boss cadence is correct genre DNA |
| Are we at target D1 40% / D7 15%? | **Not proven; model mid 34% / 12%** after P0–P2 |
| Biggest remaining D1 lever | Push + ASO + identity beauty for under-served personas |
| Biggest remaining D7 lever | Real content drops + hangar “tomorrow goal” + streak depth |
| Can we market hard now? | **No** — soft launch + measure first |
| What P0–P2 bought us | Lower first-session churn; better female path; clearer session goal |

**One-liner:**  
> REVOXEL NEON has a **credible retention architecture** for hybridcasual, but **cohort proof is missing** and modeled D1/D7 sit **just under** the paid-UA bar. Close the last ~5–6pp with push, content cadence, and soft-launch measurement before scaling.

---

*Analysis grounded in: `config.ts` KPI targets, `AnalyticsEvents`, engine FTUE/boss/revive, persona playtest (calibrated UX 6.4), industry hybridcasual bands. Update after first 1k live installs.*
