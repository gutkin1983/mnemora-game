# Soft-launch pack A+C · v3.46.0

**Codename:** `a-c-soft-mon`  
**Markets:** PH · ID · BR · TR · MX  
**Watch window:** 14 days  

## What shipped

### A — Soft-launch readiness
| Item | Status |
|------|--------|
| Starter modal after Boss1 (gate fixed) | ✅ |
| Mon funnel counters + KPI panel | ✅ |
| Store listing asset map (icon/feature/copy) | ✅ `storeListingAssets()` |
| 14-day checklist | ✅ `SOFT_CHECKLIST` |
| Docs + watchlist | ✅ this file |

### C — Starter mon UX
| Fix | Detail |
|-----|--------|
| **Bug** | `boss1Milestone` set `starterPackSeen: true` → modal **never** showed |
| **Bug** | effect gated on `firstBossBonusClaimed` (never set) |
| **Fix** | unlock with `boss1MilestoneClaimed` + `starterPackSeen: false` |
| **Fix** | `starterEligible()` + clear-phase delay 450ms |
| **UX** | BEST FIRST BUY badge · rewards aligned 220◆ / 1500₿ |
| **Analytics** | starter_view / click / buy / dismiss + iap_* |

## 14-day watchlist (ops)

| Day | Look at |
|-----|---------|
| 0–1 | Crash-free, FTUE, Boss1 reach, starter_view rate |
| 2–3 | D1 proxy, starter CVR, iap_view ≥8% |
| 4–7 | D7 setup, payer%, ad_reward / DAU |
| 8–14 | green_light, ROAS if any paid, decide scale |

### Green light (do **not** scale UA until)
- D1 ≥ 32% soft / 40% target  
- Boss1 reach ≥ 35–45%  
- iap_view ≥ 8%  
- Crash-free ≥ 99%  
- starter modal fires on device (sandbox buy OK)

## Store listing (upload)
From `storeListingAssets()` / ART-3:
- Icon: `/icons/app-icon-1024.png`
- Feature: `/ui/feature-graphic.png`
- Poster: `/ui/title-duo-art1.png`
- Subtitle + keywords in `softLaunchPack.ts`

## Dev QA
1. New profile → play to stage 5 boss kill  
2. Clear screen → **Starter** modal ≤1s  
3. KPI panel shows mon funnel lines  
4. Dismiss once → no spam every clear  
5. Sandbox `VITE_IAP_SANDBOX=1` buy grants gems/coins  

## Code
- `src/lib/monetization/softLaunchPack.ts`
- `compMonPack.boss1Milestone` (seen fix)
- `GameApp` starter effect + modal
