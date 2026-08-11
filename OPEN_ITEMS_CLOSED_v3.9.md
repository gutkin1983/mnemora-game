# Open items closed — v3.9.0 `open-items-close`

## What was open → what we shipped

| Open item | Status | Delivery |
|-----------|--------|----------|
| Real device AdMob/IAP | **Soft path done · scale still human** | Mon QA smoke, `DEVICE_MON.md`, `device-mon-check.mjs`, native auto-mark when plugins ready, `VITE_DEVICE_MON_PROOF=1` for post-TestFlight |
| Live UA D1/D7 | **Done (local + Firebase mirror)** | `uaCohort.ts`, KPI panel UA RETENTION, Sim D1/D7, emit snapshot |
| Production art / BGM | **Improved** | Shop prefers HD JPG when loaded; `audioBeds.ts` looping hub/combat/boss/victory beds under music bus |
| Split engine.ts | **Started** | `engineMath.ts` extracted; `ENGINE_SPLIT.md` next slices |

## Tests (2026-08-07)

| Test | Result |
|------|--------|
| typecheck | ✅ |
| prod build | ✅ |
| death-e2e.mjs | ✅ last stand → death_cam → revive |
| device-mon-check.mjs | ✅ soft monQa |
| Playwright combat HUD | ✅ DASH/ULT/KIT |
| Playwright death | ✅ phase revive |
| KPI UA Sim D1 | ✅ day1Returns≥1 |
| Page errors | 0 |

## Honesty

- **Soft-launch web:** mon QA + death e2e + metrics UI = ready to measure  
- **Scale / paid UA:** still needs **real TestFlight/Play** ad+IAP proof then `VITE_DEVICE_MON_PROOF=1`  
- BGM is **high-quality procedural beds**, not licensed WAV packs  
- Engine split is **math layer only** — full combat/death modules still planned  

## How to verify

```bash
node scripts/death-e2e.mjs
node scripts/device-mon-check.mjs
# In app: version → RUN MON QA · Ops → KPI → Sim D1/D7 · PLAY → DASH
```
