# REAL path to $500k–$1M / month · MNEMORA

**Date:** 2026-08-09  
**Build today:** product prototype (web) ~v3.72  
**Truth:** more Echo systems alone will **not** produce $500k–$1M.  
Revenue = **distribution × retention × monetization × ops cadence**, measured on **real installs**.

---

## 0. Math (non-negotiable)

| Target | Formula | Example working set |
|--------|---------|---------------------|
| **$500k/mo** | DAU × ARPDAU × 30 | **60k DAU × $0.28** |
| **$1.0M/mo** | same | **95k DAU × $0.35** |

Hybridcasual fair-mon (cosmetics + ads, weak power IAP):
- ARPDAU **$0.15–0.35** is realistic only with **ads + desire cosmetics + BP** and healthy D1/D7.
- Power-mon games (Archero 2) hit same $ with **fewer DAU**. We chose fair mon → we need **more users or better ads**.

**Install rough (if D1~40%, D30 sticky ~5–8% of installs as DAU band):**  
To hold ~60k DAU you typically need **hundreds of k–1M+ monthly installs** depending on retention — **UA budget is the main lever**, not another boss phase.

---

## 1. What actually moves the number (ranked)

| Rank | Lever | Impact on $500k–$1M | Can code alone do it? |
|-----:|-------|---------------------|------------------------|
| 1 | **UA + creatives that convert** | DAU | No — money + creatives + store |
| 2 | **Live D1/D7** | holds DAU, LTV | Only measure in soft launch |
| 3 | **ARPDAU** (ads + IAP fair) | revenue per user | Needs stores + mediation |
| 4 | **Store CVR** (icon, video, ASO) | cheaper CPI | Art + listing ops |
| 5 | **Content/liveops cadence** | D7–D30 | Ops humans + thin content |
| 6 | **Core loop polish** | D1 baseline | Yes — but we already have enough to soft-test |
| 7 | Meta systems / novelty packs | marginal | **Diminishing** — stop thrash |

**Conclusion:** Development focus must **flip** from “new fantasy systems” → **shippable product + measurement + mon plumbing + art for CVR + soft launch science**.

---

## 2. Current state (honest)

| Area | Status | Blocks $500k? |
|------|--------|---------------|
| Playable one-thumb loop + Echo USP | Exists | No |
| Fair mon design | Exists | No |
| Web build / preview | Exists | — |
| **iOS/Android store builds + IAP live** | Incomplete / not proven | **YES** |
| **Ad mediation live** | Not proven | **YES** |
| **Firebase/GA4 live cohorts** | Partial design | **YES** |
| **Soft launch country + UA $** | Not run | **YES** |
| **Production art store-thumb** | Partial slice | **YES** for T1 |
| Feature density | High / noisy | Can hurt CVR/FTUE |
| Claim ready for $500k | **NO** | — |

---

## 3. Real roadmap — 5 phases with GO/NO-GO

### Phase A — **Ship surface** (3–5 weeks)  
**Goal:** real users can install from TestFlight / internal track.

| ID | Task | Owner skill | Done when |
|----|------|-------------|-----------|
| A1 | Freeze feature set (stop demand thrash) | Lead | Changelog freeze list |
| A2 | Production `npm run build` green + smoke on built assets | Eng | No blank MIME errors |
| A3 | Capacitor/native shell iOS + Android | Mobile | Installable builds |
| A4 | StoreKit + Play Billing wired to catalog SKUs | Mobile/Mon | Sandbox purchase success |
| A5 | AdMob/AppLovin mediation: banner off, interstitial rare, rewarded opt-in | Mon | eCPM test impressions |
| A6 | Crashlytics + GA4 production property | Data | Events in DebugView + 24h |
| A7 | Privacy (ATT, GDPR) real flows | Mobile | Store compliance |
| A8 | Performance pass low-end Android | Eng | 30–60 FPS mid-band devices |

**GO A→B:** crash-free sessions ≥99%; IAP sandbox OK; rewarded ad fill test OK; build installs on 3 devices.

### Phase B — **Soft launch science** (4–6 weeks)  
**Goal:** learn CPI, D1, playtime — not revenue scale.

| ID | Task | Done when |
|----|------|-----------|
| B1 | Store listing EN: icon, 5 screens, 15–30s video (Echo dash 2–4s) | Live listing soft country |
| B2 | Soft countries: **PH → ID → BR** (low CPI learn) | Apps live |
| B3 | UA $3–10k test: 3 creatives (Perfect Dash / Echo Cinema / Fair line) | CPI + IPM reported |
| B4 | KPI board: D1, D7, stage5 clear, echo_adopt, death_retry, IAP D7, ad ARPDAU | Daily sheet |
| B5 | Only P0 bugfixes + FTUE if D1 < 35% | No new meta systems |
| B6 | Creative iterate weekly (kill losers) | Best creative IPM↑ |

**Targets (soft, not $500k yet):**

| Metric | Kill | Survive | Strong |
|--------|------|---------|--------|
| D1 | <32% | 35–40% | ≥42% |
| D7 | <10% | 12–15% | ≥16% |
| Stage5 clear (new) | <40% | 50% | ≥55% |
| echo_use D0 | <40% | 50% | ≥60% |
| CPI (PH) | >$0.40 useless | $0.15–0.30 | <$0.20 |
| ARPDAU soft | <$0.05 | $0.08–0.12 | ≥$0.12 |

**GO B→C:** D1≥38% AND D7≥12% AND crash OK AND at least one creative with stable CPI.  
**NO-GO:** D1<32% after 2 creative+FTUE iterations → revisit core loop or kill project spend.

### Phase C — **Monetization that pays (fair)** (3–5 weeks, parallel late B)  
**Goal:** ARPDAU path without power P2W.

| ID | Task | Done when |
|----|------|-----------|
| C1 | SKU live: starter $2.99, runway $4.99, BP $9.99, remove-ads comfort $4.99 | Real receipts |
| C2 | Offer timing: after stage≥3, never pre-boss wall | Convert without review bomb |
| C3 | Rewarded ads: double coins / revive optional only | ≥0.5–1.5 ad views / DAU |
| D4 | Interstitials: max 1 / few minutes, never on death spam | Retention not crushed |
| C5 | BP season 30 days operated | Season 1 live |
| C6 | Economy: coin sinks for cosmetics only | No power inflation |

**GO:** payer rate direction ≥1.5–2.5% D7 **or** ad ARPDAU carrying if IAP low; reviews not “pay to win”.

### Phase D — **Content & ops cadence** (ongoing, start week 4 of B)  
**Goal:** D7–D30 so DAU can scale.

| ID | Task | Cadence |
|----|------|---------|
| D1 | Weekly cosmetic drop (1 frame/trail) | Weekly |
| D2 | Daily seed race reward (cosmetic) | Daily |
| D3 | One new room mutator or boss skin / 2 weeks | Biweekly |
| D4 | Balance patch from live deaths | Weekly |
| D5 | Customer support / store replies | Daily |
| D6 | **Do not** ship co-op netcode before $100k/mo | — |

### Phase E — **Scale to $500k then $1M** (3–9 months after GO B)  
**Goal:** spend into markets that pay.

| Step | Action | $ band (order-of-magnitude) |
|------|--------|-------------------------------|
| E1 | Scale UA in soft geos while ROAS D7 acceptable | $10k→$50k+/mo spend |
| E2 | Add mid-tier geos (TR, MX, etc.) | growing DAU |
| E3 | US/KR **only if** art CVR + creatives ready | ARPDAU lift |
| E4 | Creator seeding with Echo Cinema templates | organic assist |
| E5 | Liveops + BP keep D7 | hold DAU |
| E6 | Reinvest until **~60k DAU × ~$0.28** = **$500k** | floor |
| E7 | Push ARPDAU to ~$0.32–0.35 + ~90k+ DAU = **$1M** | stretch |

**If ROAS broken:** cut spend, fix retention/mon — **do not** add random features.

---

## 4. Development backlog that matters (priority order)

### P0 — must build for money path
1. Native release pipeline (iOS/Android)  
2. Live IAP + restore  
3. Live ads mediation  
4. Production analytics (D1/D7 automated)  
5. Store listing assets (icon/video Echo 10s)  
6. FTUE/performance only if metrics fail  
7. Crash-free + ANR budget  

### P1 — lifts ARPDAU / D7 after soft data
1. BP season ops tools  
2. Offer remote config (no app release)  
3. Creative export automation (cinema → ad)  
4. 5–10 production room/boss art for CVR  
5. A/B remote flags (death CTA, offer timing)  

### P2 — only after soft GO
1. More chapters volume  
2. Async social polish  
3. Limited collabs  
4. **Not:** realtime co-op, gear gacha, token listing  

### Kill list (stops $ path)
- New “mega system” every day without live KPI  
- Power paywalls  
- Feature freeze breaks for vanity  
- Claiming $1M before soft D1  

---

## 5. 90-day plan (concrete calendar)

| Week | Focus | Output |
|-----:|-------|--------|
| 1 | Feature freeze + build prod + analytics prod | Checklist A1–A2, A6 start |
| 2 | Capacitor iOS/Android + IAP sandbox | A3–A4 |
| 3 | Ads + privacy + device QA | A5–A8 **GO A** |
| 4 | Store listing + PH soft submit | B1–B2 |
| 5–6 | UA $ test 3 creatives + read D1 | B3–B4 |
| 7 | FTUE/bugs only if D1 low | B5 |
| 8 | Mon SKUs live + rewarded | C1–C3 |
| 9–10 | Second creative wave + BP season start | B6, C5 |
| 11–12 | GO/NO-GO scale decision | D1≥38%, D7≥12%? |

**Budget (illustrative, not quote):**  
- Soft UA test: **$5–15k**  
- Art store pack: **$5–25k** (freelance/prod)  
- Mobile eng/native: **1–2 eng × 4–8 weeks**  
- Without UA+store, code sprints → **$0 revenue**

---

## 6. Team roles required

| Role | Why |
|------|-----|
| Game eng (you have AI assist) | Client, balance |
| Mobile eng | Store, IAP, ads, ATT |
| Artist (production) | Icon, characters, UA stills |
| UA / growth | Creatives, bids, ROAS |
| Designer/PM | Freeze scope, KPI |
| Ops (part-time) | BP, weekly drop, support |

Solo only-code → **cannot** hit $500k. Need **growth + art + spend**.

---

## 7. Decision tree

```
Ship native + mon + ads
    → Soft PH/ID/BR + small UA
        → D1≥38% & D7≥12%?
            YES → scale spend + mon optimize → chase 60k DAU
            NO  → only FTUE/core/creative; if still NO after 2 loops → stop scale
        → ARPDAU≥$0.12 soft?
            YES → scale
            NO  → ads placement + offer timing + art desire; never power P2W first
```

---

## 8. What we stop doing in the sandbox

| Stop | Why |
|------|-----|
| 20-cycle feature festivals | No installs → no $ |
| Claiming readiness scores as revenue | Lies to planning |
| Cloning A2 mon | Breaks positioning + reviews |
| Co-op servers pre-scale | Cost sink |

| Start | Why |
|------|-----|
| Store-shippable build | Real users |
| KPI ritual weekly | Truth |
| Creative production | DAU |
| Art for thumb-stop | CVR/CPI |

---

## 9. One-page answer to “what will get us there?”

1. **Put the game on stores** with real IAP/ads/analytics.  
2. **Soft launch** cheap geos with **Echo creatives**.  
3. **Hit retention gates** (D1/D7) or fix only what moves them.  
4. **Make fair mon actually convert** (starter/BP/ads).  
5. **Spend into UA** only when ROAS/retention allow.  
6. **Operate weekly content** so scaled DAU doesn’t die.  
7. Scale until **~60k DAU × ~$0.28 ARPDAU** ($500k), then T1 + higher ARPDAU for **$1M**.

**There is no code-only shortcut.**  
The prototype is for **learning**; the company process above is for **money**.
