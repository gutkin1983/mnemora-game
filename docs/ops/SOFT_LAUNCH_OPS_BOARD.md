# Soft Launch Ops Board · 14 days

**Start:** 2026-08-08  
**End:** 2026-08-22  
**Markets:** PH · ID · BR · TR · MX  
**Build:** v3.46.1 `b-store-ops`

## How to use (Google Sheets / Notion)
1. Import **`SOFT_LAUNCH_14D_BOARD.csv`** → tasks tab  
2. Import **`DAILY_METRICS_LOG.csv`** → metrics tab  
3. Status values: `todo` → `doing` → `blocked` → `done`  
4. Gates (priority=Gate) must be green before paid UA scale  

## North-star gates
| Gate | Target |
|------|--------|
| D1 | ≥32% soft / 40% ideal |
| Boss1 reach | ≥35–45% |
| iap_view | ≥8% |
| Payer% | ≥3% |
| ARPDAU | → $0.08 |
| Crash-free | ≥99% |
| green_light | required to scale |

## Owner swimlanes
| Owner | Focus |
|-------|--------|
| dev | IAP, ads, starter, art-B, crashes |
| ops | Store listing, builds, crash dashboards |
| ua | Creatives, CPI, D1/D7, green light |
| liveops | Calendar, banners, fashion week |

## Week plan
### Days 0–1 — Ship
- Store listing from zip  
- Sandbox IAP + rewarded  
- Starter modal QA  
- Art-B walk on device  

### Days 2–7 — Learn
- Daily metrics log  
- Fix friction if D1/boss weak  
- Creative tests (Echo / Death) low budget only  

### Days 8–14 — Decide
- Payer / ARPDAU read  
- **green_light?** → soft scale or iterate product  

## Links (fill)
- Firebase console: _  
- GA4: _  
- ASC / Play consoles: _  
- Store zip: `dist/REVOXEL_NEON_store_listing_v3.46.1.zip`  

## Rule
**No global UA scale without green_light.** Soft test budget only.
