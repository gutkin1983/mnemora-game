# Plan · How we get closer to $500k–$1M / month

**Status:** Far today ($0 live, 0 DAU).  
**Goals unchanged:** $500k floor · $1M stretch.  
**Principle:** Only work that moves **installs → D1/D7 → ARPDAU → DAU scale**.  
**Stop:** feature festivals, vanity scores, co-op/gacha/crypto pre-scale.

---

## 1. North star math

| Goal | Working equation |
|------|------------------|
| **$500k/mo** | ~**60 000 DAU** × **$0.28 ARPDAU** × 30 |
| **$1M/mo** | ~**95 000 DAU** × **$0.35 ARPDAU** × 30 |

Fair mon (our choice) → need **more DAU or strong ads+cosmetics**, not Archero power packs.

**Proximity metric (use weekly):**
```
proximity_500k = live_monthly_usd / 500_000
```
Today: **0%**. Every task below must raise either **DAU** or **ARPDAU** or **probability of soft GO**.

---

## 2. Stages of approach (what “closer” means)

| Stage | Name | Definition of closer | Approx time* |
|------:|------|----------------------|--------------|
| 0 | Focus | Clean product + team knows freeze | 1–2 w (partially done) |
| 1 | Installable | Testers on iOS/Android builds | 1–3 w |
| 2 | Soft live | PH (then ID/BR) + first 1k–5k installs | 3–6 w |
| 3 | Soft GO | Live D1≥38%, D7≥12%, crash≥99% | +2–4 w after soft |
| 4 | Mon proves | ARPDAU ≥$0.08–0.12 soft | +2–4 w |
| 5 | Scale learn | UA spend grows while ROAS holds | 2–6 mo |
| 6 | **$500k** | ~60k DAU × ~$0.28 | 9–18 mo after stage 3 |
| 7 | **$1M** | ~95k DAU × ~$0.35 + T1 | 12–24 mo after stage 3 |

\*With mobile eng + art + UA owner + budget. Without store/UA → stuck at stage 0–1.

---

## 3. Workstreams (always 6)

| ID | Stream | Output |
|----|--------|--------|
| **S** | Ship | Signed builds, store listing, compliance |
| **G** | Growth | Creatives, UA, CPI, ASO |
| **R** | Retention | D1/D7, FTUE, balance from live |
| **M** | Monetization | Live IAP/ads, fair convert |
| **A** | Art/CVR | Icon, screens, desire cosmetics |
| **O** | Ops | Weekly drops, support, KPI ritual |

---

## 4. Task backlog (execute in order)

### Epic 0 — Discipline (this week)
| ID | Task | Owner | Done when |
|----|------|-------|-----------|
| E0.1 | Feature freeze: no new meta systems | Lead | Written freeze list |
| E0.2 | Player home stays PLAY-first (ops 5-tap only) | Eng | Smoke: no ops farm default |
| E0.3 | Single source of truth KPI sheet | Growth | Sheet with D1 D7 CPI ARPDAU DAU |
| E0.4 | Kill vanity “ready for $1M” claims | All | Only live math claims |

### Epic 1 — Ship to hands (Stage 1) · **highest leverage now**
| ID | Task | Owner | Done when |
|----|------|-------|-----------|
| E1.1 | Android signed **AAB** (release) | Mobile | File + version code |
| E1.2 | iOS **Archive → TestFlight** | Mobile | External testers link |
| E1.3 | Crashlytics + GA4 **production** property | Data | Events in DebugView 24h |
| E1.4 | Privacy policy + support URLs live | Ops | HTTPS 200 |
| E1.5 | ATT / GDPR consent real | Mobile | Store-safe |
| E1.6 | Internal test 10–20 people, 3 devices low-end | QA | Crash-free notes |
| E1.7 | Fix P0 crashes only | Eng | No blockers |

**Exit Epic 1:** strangers can install without your laptop.

### Epic 2 — Soft launch PH (Stage 2)
| ID | Task | Owner | Done when |
|----|------|-------|-----------|
| E2.1 | Play / ASC listing from `store/soft-ph` | Ops | Live PH (or PH+ID) |
| E2.2 | 5 screens + 15–30s video (dash 2–4s) | Art+UA | In store |
| E2.3 | SKUs live (starter, runway, BP, remove-ads) fair only | Mon | Sandbox→prod purchase |
| E2.4 | Rewarded ads mediation live | Mon | Fill rate logged |
| E2.5 | Soft country order PH→ID→BR | Growth | Track availability |
| E2.6 | First 1 000 installs (organic+UA mix) | Growth | Console count |

**Exit Epic 2:** real users, not models.

### Epic 3 — Soft science (Stage 3) · **decide if goal is reachable**
| ID | Task | Owner | Done when |
|----|------|-------|-----------|
| E3.1 | Weekly KPI ritual (Mon) | Growth | Sheet filled |
| E3.2 | 3 creatives only: Perfect / Echo pack / Fair endcard | UA | IPM/CPI each |
| E3.3 | UA learn budget **$5–15k** | Growth | Spend + report |
| E3.4 | If D1<38%: FTUE-only fixes (echo 5s, death retry) | Eng | A/B or before/after |
| E3.5 | If stage5 clear low: balance from death heatmap | Eng | Patch |
| E3.6 | GO/NO-GO meeting | Lead | Written decision |

**GO scale:** D1≥38% AND D7≥12% AND crash≥99%.  
**NO-GO:** D1<32% after 2 creative+FTUE loops → pause spend, rethink core/creative.

### Epic 4 — ARPDAU (Stage 4)
| ID | Task | Owner | Done when |
|----|------|-------|-----------|
| E4.1 | Offer after value (runs≥3, stage≥3) remote config | Eng | Live |
| E4.2 | BP season 30d cosmetics only | Ops+Eng | Season 1 |
| E4.3 | Rewarded: double coins / optional revive only | Mon | No forced full-screen spam |
| E4.4 | 1–2 **desire** skins (art that people want) | Art | Convert > floor |
| E4.5 | No power IAP audit | Lead | Pass |
| E4.6 | ARPDAU weekly | Growth | ≥$0.08 soft → push $0.12+ |

### Epic 5 — Scale toward $500k (Stages 5–6)
| ID | Task | Owner | Done when |
|----|------|-------|-----------|
| E5.1 | Scale UA only while D7/ROAS hold | Growth | Spend ladder |
| E5.2 | Creative factory weekly (kill losers) | UA | 1+ winner always |
| E5.3 | Weekly cosmetic drop | Ops | Calendar |
| E5.4 | Content every 1–2 weeks (room/boss/mutator) | Eng+Art | Patch notes |
| E5.5 | Expand geo: PH→ID→BR→TR/MX→T1 if CVR ok | Growth | Live |
| E5.6 | Chase **60k DAU × $0.28** | All | Monthly $ ~500k |

### Epic 6 — $1M stretch (Stage 7)
| ID | Task | Owner | Done when |
|----|------|-------|-----------|
| E6.1 | T1 creatives + art CVR bar | UA+Art | US/KR test |
| E6.2 | ARPDAU → ~$0.32–0.35 (ads+cosmetics+BP) | Mon | Live |
| E6.3 | ~90–100k DAU hold | Growth | Live |
| E6.4 | Ops maturity (support, seasons) | Ops | Stable D7 |

---

## 5. 90-day execution calendar

| Week | Focus | Epic |
|-----:|-------|------|
| 1 | Freeze + signed Android + analytics prod | E0, E1 |
| 2 | TestFlight + privacy + device QA | E1 |
| 3 | Store listing soft PH submit | E2 |
| 4 | Soft live + first creatives | E2–E3 |
| 5–6 | UA learn $ + read D1 | E3 |
| 7 | FTUE/balance only if D1 weak | E3 |
| 8 | IAP/ads convert push | E4 |
| 9–10 | BP + desire skin | E4 |
| 11–12 | GO/NO-GO scale | E3–E5 |

---

## 6. What NOT to put in the backlog

- New Echo meta / reactors / 20-cycle theater  
- Realtime co-op  
- Gear power gacha  
- Token/listing  
- “One more audit” without installs  

---

## 7. Roles required

| Role | Why closer to goal |
|------|--------------------|
| Mobile eng | E1–E2 impossible without |
| UA / growth | DAU |
| Artist | CPI + ARPDAU desire |
| Client eng | FTUE/balance only on data |
| Ops (part-time) | D7 at scale |
| Lead | GO/NO-GO discipline |

---

## 8. Weekly scorecard (print)

| Metric | Target soft | Target scale |
|--------|-------------|--------------|
| D1 | ≥38–42% | hold |
| D7 | ≥12–16% | hold |
| Crash-free | ≥99% | ≥99.5% |
| CPI (soft geo) | learn | efficient |
| ARPDAU | ≥$0.08–0.12 | →$0.28 |
| DAU | grow | →60k / →95k |
| proximity_500k | >0% | →100% |

---

## 9. First 10 tasks to start Monday

1. E1.1 Android AAB  
2. E1.2 TestFlight  
3. E1.3 GA4+Crashlytics prod  
4. E1.4 Privacy/support URLs  
5. E1.6 Internal testers  
6. E2.1 Soft PH listing submit  
7. E2.2 Store video Echo 2–4s  
8. E2.3 Live SKUs  
9. E3.2 Three creatives  
10. E3.3 UA $5–15k learn  

**Product eng in sandbox after that:** only P0 bugs + FTUE if D1 fails.

---

## 10. Bottom line

| Question | Answer |
|----------|--------|
| How do we get closer? | Ship → soft users → prove D1/D7 → mon → scale UA |
| Fastest proximity lift | **Installable builds + soft PH + first paid installs** |
| Time to first % > 0 of $500k | When first dollar of IAP/ads posts (Epic 2–4) |
| Time to $500k | Months of scale after soft GO + budget |
| Can code alone finish it? | **No** |

Full history: `REAL_PATH_TO_500K_1M.md`, `ROADMAP_TO_500K_1M.md`, `HONEST_AUDIT_FAR_FROM_GOAL.md`.
