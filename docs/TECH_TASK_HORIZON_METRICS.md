# TECH TASK · Horizon Metrics Lift · H0/H1 product levers

**ID:** TT-HM-375  
**Goal:** Improve product-side drivers of soft-launch gates (D1, stage clear, echo adopt, death retry) without fake revenue claims.  
**Main goal unchanged:** $500k–$1M/mo (still needs live UA).

## Problem
Soft GO needs roughly: D1≥38%, D7≥12%, stage5 clear healthy, echo felt, death→retry.  
Live data missing; we can still fix **product friction** that tanks those rates.

## Scope (in)
1. Early stage ease curve (S1–S3) for first-session success  
2. Forced Echo teach in first 12s of S1 if no dash  
3. Death → one-tap retry coach + no offer wall on first 3 deaths  
4. Magnet/pickup assist early stages  
5. Horizon KPI model + goal-distance retest  

## Scope (out)
- Fake live D1 numbers  
- Power IAP  
- New meta systems  

## Acceptance
- [ ] Code pack `horizonMetricsV375`  
- [ ] Engine wiring S1–S3 ease + echo coach  
- [ ] Typecheck pass  
- [ ] Automated test: horizon scores + distance-to-$500k report  
- [ ] Honest: canClaim500k still false without live DAU  

## Estimate
~0.5–1 eng day (this session)
