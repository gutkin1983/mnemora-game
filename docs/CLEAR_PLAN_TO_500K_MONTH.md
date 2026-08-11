# Clear plan · reach **$500,000+ / month**

**Today:** live monthly **$0** · DAU **0** · path far.  
**Goal:** **$500k+ per calendar month** (stretch **$1M/mo**).  
**Rule:** every step must raise **DAU** or **ARPDAU** or unlock the next gate.

---

## 1. The only equation that matters

```
MONTHLY_$ = DAU × ARPDAU × 30
```

| Target | DAU | ARPDAU | Monthly |
|--------|-----|--------|---------|
| **$500k/mo** | **~60 000** | **~$0.28** | ~$504k |
| **$1M/mo** | **~95 000** | **~$0.35** | ~$1.0M |

**Fair mon (our choice):** ARPDAU from **ads + cosmetics/BP**, not power IAP.  
→ You need **volume (DAU)** more than Habby-style gear whales — or higher ads efficiency.

**Proximity metric (weekly):**
```
proximity = live_monthly_$ / 500_000
```
Today **0%**. Plan below is how proximity leaves 0.

---

## 2. Gates (no gate-skipping)

| Gate | Name | Pass condition | Fail → |
|------|------|----------------|--------|
| **G0** | Ship | Signed Android + iOS in testers’ hands | Fix build |
| **G1** | Soft live | PH (then ID/BR) public + ≥1k installs | Fix store/listing |
| **G2** | Soft GO | **D1 ≥ 38%** AND **D7 ≥ 12%** AND crash ≥ 99% | FTUE/creative/core only; no scale spend |
| **G3** | Mon GO | **ARPDAU ≥ $0.10** soft (ads+IAP fair) | Desire art + rewarded; never power panic |
| **G4** | Scale GO | CPI and ROAS allow growth while D7 holds | Creative factory |
| **G5** | **$500k/mo** | DAU≈60k × ARPDAU≈$0.28 in **one month** | Keep scaling / optimize |
| **G6** | $1M/mo | ~95k × ~$0.35 | T1 + higher ARPDAU |

**You cannot be at G5 without G0–G4.** Metrics are far because we are **before G0/G1 live proof**.

---

## 3. Phase plan (what → who → done when)

### Phase 0 · Lock (this week) — **mostly done in product**
| # | Task | Done when |
|---|------|-----------|
| 0.1 | Feature freeze | Only P0 / FTUE-on-data / ship / mon |
| 0.2 | Clean player home | PLAY-first (done) |
| 0.3 | KPI sheet | Monday ritual exists |
| 0.4 | Goal = **$500k/mo run-rate** | Team aligned |

### Phase 1 · Installable (1–3 weeks) — **CRITICAL PATH**
| # | Task | Owner | Done when |
|---|------|-------|-----------|
| 1.1 | Android **signed AAB** | Mobile | Play Internal |
| 1.2 | iOS **TestFlight** | Mobile | External testers |
| 1.3 | Firebase/GA4 **prod keys** | Data | Events live |
| 1.4 | Privacy + support URLs | Ops | Store accept |
| 1.5 | 15–30 internal playtests | QA | Crash list empty |

**Exit Phase 1:** strangers install without your machine.  
**proximity still ~0%** — but G0 pass.

### Phase 2 · Soft market (weeks 3–7)
| # | Task | Done when |
|---|------|-----------|
| 2.1 | Soft **PH** listing live | Store live |
| 2.2 | Icon + 15s video = **Perfect/Echo only** | ASO live |
| 2.3 | IAP SKUs + rewarded ads **production** | First $ possible |
| 2.4 | **$8–15k** UA learn · **3 creatives only** | CPI/IPM known |
| 2.5 | First **5k+** installs | Console |

**Exit Phase 2:** real D1/D7 numbers (not models).  
**proximity:** first **>0%** if any IAP/ads revenue.

### Phase 3 · Soft science (weeks 6–10)
| # | Task | Done when |
|---|------|-----------|
| 3.1 | Weekly KPI Monday | Sheet filled |
| 3.2 | If D1 < 38% → **only** creative-native FTUE / Perfect / death CTA | D1 up |
| 3.3 | If D7 < 12% → daily seed + debt + content polish | D7 up |
| 3.4 | Creative-level D1 (ad vs organic) | Kill lying ads |
| 3.5 | **Written GO/NO-GO** | Scale or stop |

**GO (G2):** D1≥38%, D7≥12%, crash≥99%.  
**NO-GO:** D1<32% after 2 loops → do not buy scale traffic.

### Phase 4 · ARPDAU machine (parallel weeks 7–12)
| # | Task | Done when |
|---|------|-----------|
| 4.1 | Rewarded ads cadence (natural breaks) | imp/DAU logged |
| 4.2 | Echo **trails** cosmetics live | Convert > 0 |
| 4.3 | Starter + BP (cosmetics only) | Receipts |
| 4.4 | Remove-ads SKU | Optional ARPU |
| 4.5 | Soft **ARPDAU ≥ $0.10** | G3 |

**No power IAP.** If ARPDAU stuck → more desire art + ads, not ATK packs.

### Phase 5 · Scale to **$500k in a single month** (after G2+G3)
| # | Task | Mechanism |
|---|------|-----------|
| 5.1 | Scale UA only while D7/ROAS hold | DAU → 20k → 40k → 60k |
| 5.2 | Weekly creative kill/keep | Protect CPI |
| 5.3 | Weekly cosmetic drop | Hold ARPDAU |
| 5.4 | Expand PH→ID→BR→… | Volume |
| 5.5 | Hit **60k DAU × $0.28** in one calendar month | **G5 = goal** |

**Timeline realism:**  
- Phases 1–4: **~2–3 months** if team+budget exist.  
- Phase 5 to **first month at $500k**: often **several months of scale** after GO (budget-limited).  
- Claiming “$500k next calendar month” **without G0–G4** is false.  
- Claiming “$500k/mo is the target unit” is correct — we optimize for **monthly run-rate**, not multi-year drip.

### Phase 6 · $1M/mo
T1 geos + ARPDAU ~$0.35 + ~95k DAU + ops maturity.

---

## 4. 12-week calendar (execute this)

| Week | Focus | Gate |
|-----:|-------|------|
| 1 | AAB + analytics keys | → G0 |
| 2 | TestFlight + QA | G0 |
| 3 | Soft PH submit + video | → G1 |
| 4 | Soft live + first UA $ | G1 |
| 5–6 | Read D1; FTUE/creative only | → G2 |
| 7 | Mon live hard push | → G3 |
| 8 | GO/NO-GO | G2+G3 |
| 9–12 | If GO: scale ladder toward 60k DAU | → G4→G5 |

---

## 5. Roles (without these the plan stalls)

| Role | Blocks if missing |
|------|-------------------|
| Mobile eng | G0 |
| UA/growth | G1–G5 DAU |
| Artist | CPI + cosmetics ARPDAU |
| Client eng | G2 fixes only |
| Ops | D7 at scale |
| Lead | Freeze + GO/NO-GO |

---

## 6. What we do / do not do

### Do
- Ship, soft, measure, mon fair, scale  
- Echo/Perfect as **only** creative spine  
- One KPI sheet  

### Do not
- New meta systems before G2  
- Power mon panic  
- Scale UA before G2  
- Co-op / crypto  

---

## 7. Weekly scorecard (print)

| Metric | Soft target | Scale toward $500k/mo |
|--------|-------------|------------------------|
| D1 | ≥38–42% | hold |
| D7 | ≥12–16% | ≥15% better |
| Crash-free | ≥99% | ≥99.5% |
| ARPDAU | ≥$0.10 | → **$0.28** |
| DAU | grow | → **60 000** |
| **Monthly $** | >0 | → **≥$500 000** |
| proximity | >0% | → **100%+** |

---

## 8. Decision tree

```
G0 Ship?
  NO → only mobile/build work
  YES → G1 Soft live?
    NO → listing + creatives + small UA
    YES → G2 D1/D7?
      NO → FTUE/creative/balance ONLY
      YES → G3 ARPDAU?
        NO → ads + trails + BP (no power)
        YES → G4 scale UA
          → push DAU to 60k while ARPDAU ≥ $0.25
            → FIRST month with MONTHLY_$ ≥ $500k = GOAL HIT
```

---

## 9. One-page summary

| | |
|--|--|
| **Goal** | **$500k+ every month** |
| **Math** | 60k DAU × $0.28 |
| **Why far** | No live users / no UA / no proven D1 / no live ARPDAU |
| **Path** | G0→G1→G2→G3→G4→**G5** |
| **Next action** | **Phase 1: signed AAB + TestFlight + prod analytics** |
| **Product already** | Freeze, clean home, Echo FTUE, Perfect, share, fair mon design |
| **Code alone** | Cannot finish G5 |

---

## 10. Immediate checklist (start Monday)

1. [ ] E1.1 Signed AAB upload Internal  
2. [ ] E1.2 TestFlight  
3. [ ] E1.3 VITE_FIREBASE_* production  
4. [ ] Soft PH listing submit  
5. [ ] 3 creatives from Perfect/Echo 12s  
6. [ ] UA budget approved $8–15k learn  
7. [ ] Monday KPI sheet owner named  
8. [ ] GO/NO-GO date booked (week 8)

When 1–3 done, proximity can leave 0 after first paid day.  
When 5–6 done, we learn if $500k/mo is reachable for **this** product.  
When G5 math holds for a full month — **goal achieved**.
