# REVOXEL NEON — Graphics & UI Deep Audit

**Build:** v2.7.0 · `kpi-d7-hooks`  
**Date:** 2026-08-06  
**Method:** live screenshot review (home / shop / hangar / loadout / combat) + art stack code (`artBible`, `charAtlas`, `propAtlas`, `render`, `shopArt`, `GameApp`, `styles.css`)  
**Benchmarks:** Archero 2, Survivor.io, Fate War-class hybridcasual (readability + desire, not AAA 3D)  
**Evidence:** `/workspace/screenshots/ui-audit/`

---

## Executive verdict

| Area | Score | Ceiling | One-line |
|------|------:|--------:|----------|
| **Art direction (bible)** | **7.4** | 9.0 | Path B is coherent on paper |
| **In-world combat graphics** | **6.6** | 8.5 | Readable voxels; low “premium density” |
| **Characters / silhouettes** | **6.2** | 8.5 | Roles OK; still same “toy cube” family |
| **Environments / props** | **5.8** | 8.5 | Floor OK; buildings feel blocky-cheap |
| **Shop / desire art** | **5.4** | 9.0 | Honest procedural ≠ want-to-buy |
| **Title / ASO first frame** | **6.0** | 9.0 | Poster exists; crowded & not iconic |
| **Meta UI (hangar/BP/home)** | **5.5** | 8.5 | Feature-complete, **information overload** |
| **Combat HUD / UX** | **6.8** | 8.5 | Functional; hierarchy soft |
| **Motion / juice UI** | **6.5** | 8.0 | Combo/draft improved; polish uneven |
| **Design system consistency** | **6.0** | 8.5 | Neon UI tokens vs warm voxel grade clash |
| **Weighted overall** | **~6.2** | **8.5** | **Playable chart-aspirant, not store-poster ready** |

**Honest one-liner:**  
> Graphics/UI are **above prototype**, **below chart hybridcasual**. Combat is legible; **meta screens sell systems, not fantasy**. Biggest ROI is **home hierarchy + shop desire art + prop/building fidelity**, not another feature panel.

---

## Scorecard vs market bar

```
                    Now    Soft-launch bar    Chart bar
Combat readability  ████████░░  ████████░░     █████████░
Combat beauty       █████░░░░░  ████████░░     █████████░
Title icon/poster   █████░░░░░  ████████░░     ██████████
Shop desire         ████░░░░░░  ████████░░     ██████████
Meta UI clarity     █████░░░░░  ████████░░     █████████░
One style language  ██████░░░░  █████████░     ██████████
```

---

## Block 1 — Art bible & pipeline

### What’s good
- Single Path B grammar: MagicaVoxel cubes, outline, warm grade (`artBible` v1.7)
- Faction palettes, silhouette heights, quality tiers (anim perf)
- Floors are procedural voxel (photo quarantine — correct after past mistakes)
- Hero male/female atlas split (P2)

### Gaps
| ID | Issue | Impact |
|----|--------|--------|
| A1 | **UI chrome is cool-neon purple** (`#07061a`, Orbitron) while **world is warm meadow/voxel** | Split-brain “two games” |
| A2 | Art bible version **1.7** not enforced in UI tokens | Drift |
| A3 | Shop still *can* fall back to JPG paths; combat uses canvas icons | Desire inconsistency |
| A4 | No authored key art beyond runtime canvas upscale | ASO weak |

### Proposals
1. **Unify grade:** either warm Path B UI (cream/teal/soil) *or* cool the world grade toward neon — pick one (recommend **warm hybrid UI**: surface `#12151c`, accent cyan kept, less purple haze).  
2. Export **static ASO key art** 1024/2048 from atlas hero+boss pose (not live DOM).  
3. Freeze shop to **combat-identical** icons only; kill JPG product path for ship.

---

## Block 2 — Title / home hub (screenshot 01)

### Observed
- Hero poster + NEXT BOSS chip — good direction  
- Then stacked: biome strip, chips, SESSION GOAL, DAILY PATH, TOMORROW POWER, WEEKLY MOD, PLAY, CHAPTER/QUICK, mon line, KPI, 4 nav buttons  
- **Visual weight fights PLAY** — CTA is below fold of attention  
- Hero silhouette still “small robot with gun” — not iconic Archero archer silhouette  

### Scores
| Criterion | /10 |
|-----------|----:|
| Hero presence | 6 |
| CTA hierarchy | 4 |
| Information density | 3 |
| Brand memory | 5 |
| Emotional sell | 5 |

### Proposals (P0 home)
| # | Change | Why |
|---|--------|-----|
| H1 | **Collapse meta into one “Ops” row** — Weekly + Daily path share one card; hide KPI from players (debug only) | Cognitive load |
| H2 | **PLAY first** — move primary CTA above weekly / hangar CTAs | Conversion |
| H3 | Poster: hero **larger 40%**, biome strip **2 icons or swipe**, remove 4-biome always-on | Focus |
| H4 | Session goal + tomorrow power → **single “Goals” accordion** default collapsed after first open | D7 without clutter |
| H5 | Title wordmark: REVOXEL only; “NEON” as badge not second logo | Brand |

---

## Block 3 — Combat world (screenshots 06–07)

### Observed
- Meadow floor readable; curb/arena clear  
- Enemies distinct enough at a glance (runner vs shooter)  
- HUD: LV, stage, boss-in-N, HP/XP bars, coins/kills — works  
- Action cluster MED/WEAPON/DASH readable  
- **Buildings/trees look like stacked Lego with simple windows** — not “hand-crafted stage”  
- Few mid-ground props; depth layers thin  
- Ground can read **repetitive** (large green planes)  
- Combo/juice improved but world still “quiet” between shots  

### Scores
| Criterion | /10 |
|-----------|----:|
| Readability (who is threat) | 7.5 |
| Spatial clarity | 7.0 |
| Prop craft | 5.0 |
| VFX density (chart) | 5.5 |
| Biome identity mid-run | 6.0 |

### Proposals
| # | Change | Effort |
|---|--------|--------|
| C1 | **Prop atlas pass:** houses with roof overhang, window light, 2–3 variants per biome | M |
| C2 | **Parallax strip** of distant voxel hills (not photo) | S |
| C3 | Floor: micro-detail cubes + path dirt only in walkable band | M |
| C4 | Enemy **role weapons** always drawn (already partial) + shadow + HP only when damaged (simple HUD already helps) | S |
| C5 | Hit VFX: unique per bullet style (rail vs shot) — already styles; **scale + chroma** up on high quality | S |
| C6 | Boss: larger silhouette + arena decal ring (phase telegraph) | M |

---

## Block 4 — Characters

### Observed
- Procedural atlas: emblem, boots, female ponytail — better than sticks  
- Still **32×-feel** after upscale: soft, same cube density as props  
- Skin tint in combat works; **gender difference subtle at distance**  
- Boss not seen in this capture set; historically shared skeleton risk  

### Proposals
| # | Change |
|---|--------|
| R1 | **Hero key poses** hand-authored 3 frames (idle/run/shoot) at 2× voxel density, bake to atlas |
| R2 | Female: wider hair mass + chest plate shape so silhouette reads at 48px |
| R3 | 4 enemy “hero units” (assassin, tank, shaman, boss) get same density pass |
| R4 | Skin recolors that also swap **trim/hat** (not only multiply color) |

---

## Block 5 — Shop & hangar (screenshots 02–04)

### Shop skins
- Tabs Female/Male — good  
- Cards: procedural bust icons — **honest but not premium**  
- Pink gender tab strong; card art looks like **debug avatars**  
- No large featured “hero of the week”  

### Shop weapons
- Better: distinct silhouettes (Pulse Rail vs Shatter Shot)  
- Still flat icon-on-card; missing **3/4 product stage** lighting  
- Trait chips OK; hierarchy name > power OK  

### Hangar
- Clean list; rank orbs good  
- **Zero fantasy** — spreadsheet with accents  
- No character preview reacting to upgrade  

### Scores
| Screen | Desire | Clarity | Style match |
|--------|-------:|--------:|------------:|
| Skins | 4 | 7 | 5 |
| Weapons | 5.5 | 7.5 | 6 |
| Hangar | 3 | 8 | 5 |

### Proposals
| # | Change |
|---|--------|
| S1 | **Featured skin hero** full-width at top of skins tab (animated idle) |
| S2 | Weapon cards: dark stage + rim light + soft reflection bar (CSS already has shop-shine — ensure on mobile) |
| S3 | Hangar: left **pilot preview** with ATK/HP bars animating on upgrade |
| S4 | Rarity frames (free/coin/gem/iap) with distinct border materials |
| S5 | Equip: already flash preview — add **confetti voxels** matching skin color |

---

## Block 6 — Loadout / draft (screenshot 05)

### Observed
- Three orbs with rarity color — solid Archero DNA  
- Background still shows world (good)  
- Copy dense: LOADOUT + Choose + Gold cores + BAN  
- Orb icons are text glyphs (⚡⚔⇉) not ability art  

### Proposals
| # | Change |
|---|--------|
| D1 | Ability **mini-icon atlas** (16 abilities) instead of emoji |
| D2 | Dim world more (bg 70% black) so orbs pop |
| D3 | Long-press BAN affordance: small “hold” ring animation |

---

## Block 7 — Design system & typography

| Token | Current | Issue |
|-------|---------|--------|
| Font display | Orbitron | Sci-fi HUD vs meadow fantasy — OK if intentional; pair with softer body |
| Font body | Noto Sans SC | EN-only product still loads SC — weight OK |
| Surface | purple void | Clashes with green biome |
| Buttons | many equal weights | PLAY not king on home |
| Safe area | present | Good |
| Touch targets | mostly ≥44px | Good |

### Proposals
| # | Change |
|---|--------|
| U1 | **Home visual budget:** max 3 “loud” modules above PLAY |
| U2 | Reduce tracking-[0.3em] labels — they scream “dev build” |
| U3 | One toast style; kill overlapping message-pop + FTUE + weekly |
| U4 | Simple HUD default **on** for first session (Robert/Lina) |

---

## Block 8 — Motion & feedback

| Element | Status | Gap |
|---------|--------|-----|
| Title bob | OK | Slightly cheap loop |
| Combo banner | Improved P1 | Need screen edge flash |
| Draft fanfare | Improved | Orbs need stagger spring |
| Shop hover shine | Desktop | Mobile needs touch press scale only |
| Chest open | Exists | Not audited this pass |
| Skin equip | Flash 1.6s | Good |

---

## Cross-cutting risk: “feature UI vs game UI”

Home currently optimizes for **retention systems** (daily, hangar, weekly, KPI, chapter, quick) at the expense of **fantasy first impression**.  
That’s correct for **liveops mid-core**, wrong for **App Store conversion**.

**Rule proposal:**  
> **Store/title mode** = hero + PLAY + 1 goal.  
> **Hub mode** after first run = full ops stack.

---

## Priority roadmap (graphics/UI only)

### P0 — 1 sprint (highest ROI)
1. **Home hierarchy rebuild** (H1–H5) — PLAY + hero dominate  
2. **Hide KPI from players** (dev/legal only)  
3. **Shop featured skin stage** (S1) + weapon stage lighting (S2)  
4. **Unify UI palette toward Path B warm** (A1)  

### P1 — 1–2 sprints
5. Prop/building density pass (C1–C3)  
6. Hero 2× hand frames + female silhouette (R1–R2)  
7. Ability icon atlas (D1)  
8. Hangar pilot preview (S3)  

### P2 — polish
9. Boss arena decals + phase VFX (C6)  
10. ASO static key art export  
11. Biome music-linked color grade  
12. First-session Simple HUD default  

---

## Acceptance criteria (when graphics/UI is “soft-launch OK”)

| Gate | Metric |
|------|--------|
| Title | Blind test: “what game is this?” → auto-shoot fantasy, not admin panel |
| Home | ≥60% first taps land on PLAY (analytics) |
| Shop | Skin equip rate female ≥ male within 15% relative |
| Combat | p50 “can’t read enemy” complaints → 0 in playtest |
| Style | One grade: UI hex set documented in artBible |
| ASO | Icon + 1 screenshot without UI clutter reads hero+gun+enemy |

---

## What not to do

- ❌ Reintroduce photo textures  
- ❌ Add more home banners (streak/KPI/weekly) without collapsing old ones  
- ❌ Chase Fate War 3D production values on this canvas stack  
- ❌ Separate “pretty shop JPG” from combat look (breaks trust)  

---

## Summary table — top 12 proposals

| ID | Area | Proposal | Sev | Effort |
|----|------|----------|-----|--------|
| H1 | Home | Collapse ops into fewer cards | P0 | S |
| H2 | Home | PLAY above meta CTAs | P0 | S |
| H3 | Home | Bigger hero, fewer biome tiles | P0 | S |
| A1 | System | Warm Path B UI tokens | P0 | M |
| S1 | Shop | Featured animated skin | P0 | M |
| S2 | Shop | Weapon product stage | P0 | S |
| C1 | World | Building/prop craft pass | P1 | M |
| C3 | World | Floor micro-detail | P1 | M |
| R1 | Char | Hero hand frames 2× | P1 | M |
| R2 | Char | Female silhouette | P1 | S |
| D1 | Draft | Ability icons | P1 | M |
| S3 | Hangar | Pilot preview | P1 | M |

---

## Overall recommendation

Ship **P0 home + shop desire + UI grade unify** before more mechanics.  
Retention hooks (D7, KPI) are **correct systems** but **visually noisy** on title — hide or fold them so the game looks like a **game**, not a **dashboard**.

**Target after P0:** graphics/UI score **7.2+** · first impression persona Lina/Maya ≥ **6.5**.

---

*Screenshots: `screenshots/ui-audit/01-home.png` … `07-combat-mid.png`*
