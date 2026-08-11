# Full-block audit · REVOXEL NEON v3.21.1

**Date:** 2026-08-07  
**Triggers:** broken home heroes · empty/ugly shop · hero too fast  
**Fixes in this build:** home duo Option A PNG · shop skins/weapons_v2 unique cards · moveSpeed 195

---

## User-reported analysis

| Issue | Root cause | Fix status |
|-------|------------|------------|
| Home main heroes broken/wrong | `titleArt` still drew **voxel atlas** duo + `imageRendering: pixelated` crushed soft art | **Fixed** — `/ui/title-duo-a2.png` + Option A composite, auto rendering |
| Shop looks terrible | All skins mapped to same hero_f/hero_m idle; no product desire | **Fixed** — 12 unique `skins_v2` + 12 `weapons_v2` staged cards |
| Hero too fast | moveSpeed **230** after A2 | **Fixed** — **195** |

---

## Block-by-block score (1–10) + notes

| # | Block | Score | Status | Top gaps |
|---|-------|------:|--------|----------|
| 1 | **Home / FTUE** | 7.8 | OK after fix | Boss teaser art still small; biome strip procedural |
| 2 | **Shop / mon** | 7.5 | Much better | Skins are recolors not unique suits; IAP sandbox only |
| 3 | **Combat loop** | 7.8 | OK | Early still a bit easy mid-run |
| 4 | **Controls / feel** | 7.6 | Speed fixed | Dash still strong; no aim assist toggle |
| 5 | **Hero art / anim** | 7.7 | Animated A2 | Only 2 walk frames; gun not per-weapon |
| 6 | **Enemy art / anim** | 7.2 | Alive A2 | Only 4 silhouettes mapped to all kinds |
| 7 | **Boss** | 7.0 | Phase HUD | Art one model; need phase skins |
| 8 | **Weapons identity** | 7.4 | Styles+trails | Shop guns ≠ hand model in combat |
| 9 | **Scenarios / rooms** | 8.0 | USP | More authored events mid-chapter |
| 10 | **Meta (hangar/BP)** | 7.3 | Works | Long-term goals thin |
| 11 | **Liveops / dailies** | 7.0 | Labels | Need real weekly content drops |
| 12 | **Audio** | 6.8 | SFX pack | Weak OST identity |
| 13 | **Perf / mobile** | 8.2 | Stable | Watch particle spikes on boss |
| 14 | **Soft-launch readiness** | 7.6 | Design OK | Device IAP + live D1/D7 pending |

**Overall:** ~**7.5 / 10** — soft-launch candidate after this polish; not chart art yet.

---

## Proposed backlog (priority)

### P0 (next session)
1. **Unique suit variants** per skin (not only tint) — 3–4 real costume sheets  
2. **Enemy roster art** — unique sheet per kind (sniper, brute, shaman…)  
3. **Combat weapon in hands** matching equipped gun  
4. **Playtest speed** on device (195) — tune 185–205 if needed  

### P1
5. Boss phase visual variants  
6. Home biome strip with real painted cards  
7. Shop “TRY ON” full-screen preview with stage lighting  
8. Mid-run difficulty curve check (stages 6–10)  

### P2
9. Liveops calendar content pack  
10. Audio pass (boss theme sting)  
11. Publisher build: real StoreKit/Play IAP proof  

---

## Metrics hypothesis (post this fix)

| Metric | Direction |
|--------|-----------|
| Shop CTR / skin equip | ↑ (unique cards) |
| Home bounce | ↓ (fixed heroes) |
| Early death from “too fast” | ↓ (195 speed) |
| D1 | unchanged until content+art depth |

---

## Verdict
User complaints addressed in **3.21.1**. Remaining biggest quality gap: **enemy variety silhouettes** and **skin costume depth** — not shop plumbing.
