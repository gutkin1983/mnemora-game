# Roadmap to $500k–$1M / month · MNEMORA

**Honest start:** far from goal ($0 revenue, 0 DAU).  
**Goals unchanged.**  
**H0 started in product:** clean player home (v3.74.0).

---

## Time answer (what leadership needs)

| Milestone | Calendar (if team + budget exist) | If only code chat / no UA |
|-----------|-----------------------------------|---------------------------|
| H0 Clean + signed builds to testers | **1–2 weeks** | builds possible; stores need humans |
| Soft PH live + first D1 read | **+4–6 weeks** | **never** without submit+UA |
| Soft GO (D1/D7) | **~6–10 weeks from now** | blocked |
| Live mon converting | **~8–12 weeks** | blocked |
| **$50–100k/mo** (if GO) | **~4–7 months** | fantasy without spend |
| **$500k/mo** | **~9–18 months** after soft GO + serious UA | not reachable code-only |
| **$1M/mo** | **~12–24 months** after soft GO + T1 | same |

**These are not promises.** They assume:
- Mobile eng + art + UA owner  
- Soft UA learn **$5–15k**, then scale budget when ROAS works  
- No major store rejection / pivot  

**Without store + UA budget: time to $500k = ∞.**

---

## What we do (workstreams)

```
W1 Product (thin)     W2 Ship native      W3 Growth/UA
W4 Art/CVR            W5 Mon live         W6 Ops cadence
```

All point at: **DAU × ARPDAU × 30**.

---

## Horizons

### H0 · Focus (NOW → 1–2 weeks) — **STARTED**
| Task | Owner | Status |
|------|-------|--------|
| Clean player home (PLAY first) | eng | **Done v3.74** |
| Ops tools behind 5-tap | eng | **Done** |
| Feature freeze | lead | ON |
| Signed Android AAB | mobile | external machine |
| TestFlight iOS | mobile | external Mac |
| Privacy + support URLs | ops | external |
| FTUE: first dash = Echo only | eng | polish if D1 fails |

**Exit H0:** 10–50 internal testers playing builds.

### H1 · Soft truth (weeks 2–8)
| Task | Exit metric |
|------|-------------|
| Soft PH (then ID, BR) | live in store |
| Listing from `store/soft-ph` | live |
| UA $5–15k, 3 creatives (Echo/Perfect only) | CPI known |
| D1 / D7 / stage5 / echo_adopt | weekly sheet |
| Fix only what kills D1 | D1≥38%, D7≥12% |

**GO H1→H2 scale learn:** D1≥38% & D7≥12% & crash≥99%.  
**NO-GO:** D1<32% after 2 loops → rethink creatives/core before burn money.

### H2 · ARPDAU (weeks 6–12, parallel)
| Task | Exit |
|------|------|
| Live IAP starter/BP | receipts |
| Rewarded ads | ≥0.5–1.5 views/DAU |
| 1–2 desire cosmetics | convert |
| No power IAP | audit |

**Target soft ARPDAU:** $0.08–0.12 then climb to $0.20+ with scale geos.

### H3 · Scale to $500k (months 3–12 after GO)
| Lever | Target |
|-------|--------|
| DAU | → ~60k |
| ARPDAU | → ~$0.28 |
| UA | continuous creative factory |
| Ops | weekly cosmetic + balance |
| Content | meaningful drop every 1–2 weeks |

Math: `60,000 × $0.28 × 30 ≈ $504,000`.

### H4 · $1M stretch (months 9–24 after GO)
| Lever | Target |
|-------|--------|
| DAU | ~90–100k+ |
| ARPDAU | ~$0.32–0.35 |
| T1 geos | only if CVR/art ready |
| Liveops maturity | Habby-class cadence light |

Math: `95,000 × $0.35 × 30 ≈ $997,500`.

---

## Budget sketch (order of magnitude, not quote)

| Item | Soft learn | Toward $500k year |
|------|------------|-------------------|
| UA | $5–15k | $100k–$500k+/mo at scale (ROAS gated) |
| Art | $5–25k pack | ongoing $5–15k/mo |
| Mobile eng | 1–2 mo | retained |
| Ops/support | part-time | full when scaled |

---

## What we improved this session (H0)

1. Removed player-facing ops farm (Phases, Demand panels, Gap, Honest claim, Cycle30, Revenue path strips).  
2. Player sees: fantasy line, best stage, session goal, debt if any, one fair offer, Race/Cinema/Shop, big PLAY.  
3. Ops: tap footer **·** five times → team tools.  
4. Freeze remains; claim $500k still **false**.

---

## Weekly ritual (from H1)

| Day | Action |
|-----|--------|
| Mon | D1/D7/crash |
| Tue | Creative kill/keep |
| Wed | Balance deaths |
| Thu | Cosmetic drop |
| Fri | Mon + support |
| Sun | Spend GO/NO-GO |

---

## Decision tree (print this)

```
Ship builds → Soft PH + small UA
  → D1 OK?
      NO → FTUE/creative/core only; retry; else stop scale
      YES → D7 OK?
          NO → content/hooks; limited spend
          YES → mon+ads live → ARPDAU OK?
              NO → desire art + offers (no power)
              YES → scale UA → chase 60k DAU × $0.28
```

---

## Bottom line

| | |
|--|--|
| Challenge | Real — we are far |
| Path | Clear — ship, soft, mon, scale |
| Time to first truth | **~6–10 weeks** with team |
| Time to $500k | **~9–18 months after soft GO** + budget |
| Time to $1M | **longer**, T1 + higher ARPDAU |
| Code-only shortcut | **None** |

Next product work after H0: only FTUE/performance bugs until live data says otherwise — **and external ship/UA**.
