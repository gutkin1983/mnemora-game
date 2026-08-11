# Path to $500k–$1M / month · MNEMORA v3.68.0

## Honest math (blended hybridcasual)

| Target | ARPDAU | DAU needed | Notes |
|--------|-------:|-----------:|-------|
| **$500k/mo** | $0.28 | **~60k** | Floor after soft→scale |
| **$750k/mo** | $0.32 | **~78k** | BP + liveops mature |
| **$1.0M/mo** | $0.35 | **~95k** | T1 markets + creatives |

Daily revenue ≈ DAU × ARPDAU. Monthly ≈ ×30.

**Not a promise:** needs live D1/D7, CPI, creatives, UA budget. Product alone ≠ $1M.

## Product readiness (modeled post-pack)

See `currentReadiness()` in `revenuePathV368.ts`.

Gates for **can talk $500k**: score≥70, D1≥40, D7≥15, fair mon.  
Gates for **$1M stretch**: score≥85, D1≥45, D7≥18, art+UA, IAP ladder.

## Continuous loop (never stop)

1 Soft PH → 2 Mon ladder → 3 Scale UA → 4 Liveops → 5 T1 markets  
Each phase has exit gate + intermediate tests (A/B metrics doc).

## Shipped in 3.68

- Revenue model + scenarios
- Fair offer ladder $2.99–$19.99 (cosmetics only)
- Post-run fair offer modal
- Home revenue strip + readiness score
- Shop IAP ladder display
- `ab_arm` assignment for tests
- Track `revenue_path` events

## What still blocks $500k–$1M

1. Live UA + CPI proof  
2. Art desire vs A2/SK for T1  
3. D7 live ≥17%  
4. IAP convert D7 ≥2–3.5%  
5. Creative machine (Echo USP)
