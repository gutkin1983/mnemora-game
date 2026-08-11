# Horizon Metrics + Main Goal Test · v3.75.0

## Tech task
[TT-HM-375](TECH_TASK_HORIZON_METRICS.md) — early ease, echo coach, death retry, magnet, goal model.

## Implemented
| Lever | Effect |
|-------|--------|
| S1–S3 pressure ease | lower enemy HP/dmg, higher magnet (newbie S1 strongest) |
| Echo coach @ 8s | force DASH = ECHO if no dash on S1 |
| Death policy | one-tap retry; suppress offers first deaths |
| Honest model cap | product score **max 78** without live installs |

## Automated tests
**4/4 passed** · typecheck OK

## Main goal ($500k–$1M)
| Metric | Value |
|--------|------:|
| Live monthly | **$0** |
| % of $500k | **0%** |
| % of $1M | **0%** |
| Product horizon (modeled) | **78/100 B** |
| Path-to-money | **43/100** |
| canClaim $500k / $1M | **false / false** |
| DAU needed @ $0.28 | **~59.5k** |
| DAU needed @ $0.35 for $1M | **~95.2k** |

## Modeled soft gates (NOT live — planning only)
| Gate | Model | Target |
|------|------:|-------:|
| D1 | **40%** | 40% |
| D7 | **11.5%** | 14% |
| Stage5 | **49%** | 55% |
| Echo adopt | **56%** | 65% |
| Death retry | **65%** | 70% |
| ARPDAU | **$0.065** | $0.10 |

## Verdict
**Product horizon improved (B / 78). Revenue path still weak (43). Live $0 — FAR from $500k–$1M.**

Next: signed builds → soft PH → UA → replace models with live D1.
