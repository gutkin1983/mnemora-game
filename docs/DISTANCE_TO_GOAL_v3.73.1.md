# Distance to $500k–$1M · 2026-08-09

## Verdict
**Native projects synced + soft PH pack ready. Revenue distance: 0% of $500k. Product ship prep ~96/100. Path-to-money ~53/100.**

## Revenue distance
| Metric | Value |
|--------|------:|
| Live monthly revenue | **$0** |
| % of $500k | **0%** |
| % of $1M | **0%** |
| Live DAU | **0** |
| DAU needed @ $0.28 ARPDAU for $500k | **~59,524** |
| DAU needed @ $0.35 for $1M | **~95,239** |

## Ship (A external) this run
| Check | OK |
|-------|:--:|
| Typecheck | ✅ |
| Production build | ✅ |
| native-www | ✅ |
| Cap sync Android | ✅ |
| Cap sync iOS | ✅ |
| Soft PH listing pack | ✅ |
| Soft PH video | ✅ |
| APK in sandbox | ❌ (no Android SDK) |
| TestFlight in sandbox | ❌ (no Xcode) |
| Store submit | ❌ |

## Phase gates (no live KPI)
- **A** GO — Ship code ready — submit TestFlight/Play still external
- **B** NO-GO — No live D1 yet — cannot GO B
- **C** GO — Fair mon code ready; live ARPDAU proves convert
- **D** GO — Ops tools ready; human cadence still required
- **E** NO-GO — Need live B+C gates before scale spend

## Honest product score
- Score **60/100 C**
- canClaim500k: **false**
- canClaim1m: **false**

## Path readiness
| Layer | Score |
|-------|------:|
| Product ship prep | **96/100** |
| Path-to-money (incl. live) | **53/100** |
| Label | MID product — need soft launch live |

## Blockers
- 0 live installs / DAU
- 0 live D1/D7
- 0 UA spend / CPI proof
- APK/IPA not built in CI (no SDK/Xcode here)
- Store not submitted
- 0 ARPDAU

## Next
1. Build signed APK/AAB on machine with Android SDK
2. Archive IPA on macOS → TestFlight
3. Submit soft PH with store/soft-ph listing
4. UA $5–10k · 3 Echo creatives
5. Read D1 at 5k installs → re-run this distance test with live KPI paste

## Artifacts
- `store/soft-ph/` listing + creatives
- `android/` + `ios/` synced web assets
- `docs/A_EXTERNAL_SHIP_STATUS.md`
