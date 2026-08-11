# User test + competitor compare · MNEMORA v3.47.0

**Date:** 2026-08-08 · **Personas:** 5 mobile · **Method:** Playwright + competitive model

---

## 1. User test results

| Metric | Score |
|--------|------:|
| **Overall (avg)** | **7.95/10** |
| Brand | 8.4 |
| Clarity / time-to-home | 7.8 |
| Fair trust | 8.3 |
| Combat hook | 8 |
| Meta (daily/BP) | 7.6 |
| Shop desire | 7.4 |
| USP identity | 8.2 |
| Low friction | 7.5 |

| Presence | |
|----------|--|
| MNEMORA on home | **5/5** |
| Brand leak | **0** |
| Echo UI in run | **5/5** |
| Nemesis signal | **4/5** |
| Avg time to home | ~4100ms |

### Persona quotes
- **F18 fashion/casual** (7.95): _Fashion lane exists; want runway moment not just grid._
- **M16 skill/hardcore** (7.95): _Echo reads as skill identity — better than generic auto-shoot._
- **F28 busy/short** (7.95): _Reach home fast enough for a coffee session._
- **M35 parent/fair** (7.95): _Fair cues visible — wallet feels safer than Archero gear._
- **22 creator/share** (7.95): _MNEMORA is shareable; want Echo Replay without dying first._

---

## 2. vs Archero 2 & Soul Knight

| Dimension | A2 | SK | **MNEMORA** | ΔA2 | ΔSK |
|-----------|---:|---:|----------:|----:|----:|
| Art desire / ASO CTR | 9.2 | 8.4 | **7.4** | -1.8 | -1 |
| Combat readability | 9 | 8 | **8.1** | -0.9 | 0.1 |
| Session hook (first 60s) | 9 | 7.5 | **7.6** | -1.4 | 0.1 |
| Build / weapon fantasy | 8.5 | 9.2 | **7.8** | -0.7 | -1.4 |
| Unique verbs | 6.5 | 8 | **8.6** | 2.1 | 0.6 |
| Liveops density | 9 | 8 | **7** | -2 | -1 |
| Monetization trust | 5.5 | 6.5 | **8.7** | 3.2 | 2.2 |
| Monetization depth ARPDAU | 9 | 8 | **6.8** | -2.2 | -1.2 |
| Social / share | 6 | 8.5 | **7.8** | 1.8 | -0.7 |
| D7 meta reasons | 9 | 8.2 | **7.5** | -1.5 | -0.7 |
| **Average** | **8.07** | **8.03** | **7.73** | | |

### Where we LEAD
- **identity_usp** — Echo + Nemesis + Death/Replay cards LEAD
- **mon_trust** — Fair cosmetics LEAD

### Where A2 beats us hardest
- **Monetization depth ARPDAU**: us 6.8 vs A2 9 (-2.2) — Intentionally shallower
- **Liveops density**: us 7 vs A2 9 (-2) — Calendar exists; cadence thin
- **Art desire / ASO CTR**: us 7.4 vs A2 9.2 (-1.8) — Chibi solid; still below Habby polish
- **D7 meta reasons**: us 7.5 vs A2 9 (-1.5) — Dailies/BP/nemesis; need runway

### Where SK beats us
- **Build / weapon fantasy**: us 7.8 vs SK 9.2 (-1.4) — MODES good; zoo thinner than SK
- **Monetization depth ARPDAU**: us 6.8 vs SK 8 (-1.2) — Intentionally shallower
- **Art desire / ASO CTR**: us 7.4 vs SK 8.4 (-1) — Chibi solid; still below Habby polish
- **Liveops density**: us 7 vs SK 8 (-1) — Calendar exists; cadence thin

---

## 3. Strategic read

```text
WIN ON:   Echo / Nemesis / Replay cards · Fair mon trust · Brand MNEMORA
MATCH ON: Combat readability, session basics, dailies/BP skeleton
LOSE ON:  Art desire, liveops density, ARPDAU depth, weapon zoo (SK)
NEVER:    Gear P2W · full co-op day-1
```

**Positioning line for publishers:**  
> Fair memory-shooter: Echo Dash + Nemesis of your past run + shareable replay cards — cosmetics only.

---

## 4. What to improve next (ranked)

| # | Improvement | Effort | Primary metric |
|---|-------------|:------:|----------------|
| 1 | Boss Signature Teach (1.2s silent) | M | boss1_clear |
| 2 | Fashion Runway Live (weekly look card) | M | skin_iap |
| 3 | Fair Meter hangar UI | S | starter_cvr |
| 4 | Echo Replay mid-run toast (not only death) | S | share_rate |
| 5 | Weapon fantasy +2 MODES / VFX pack | M | session_length |
| 6 | Liveops 90d content density (3 events/week) | M | D7 |
| 7 | Chapter key art posters (5 biomes) | M | ASO CTR |
| 8 | Modal governor hard QA + single CTA home | S | time_to_play |
| 9 | Crew Whisper async tip (1/day) | M | D7 |
| 10 | Chapter OST stems crossfade | M | session_min |

### Suggested next sprint (top 4)
1. Boss Signature Teach  
2. Fashion Runway Live  
3. Fair Meter  
4. Echo Replay mid-run toast  

---

## 5. Honest ceiling

| Path | Expected combined feel |
|------|------------------------:|
| Now (test) | **~7.95** |
| After top 4 | **~8.3–8.5** |
| Soft launch green | needs live D1/D7 in PH/ID/BR not just lab |

Screens: `screenshots/comp-user-v347/`
